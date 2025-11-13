// App.tsx - COMPLETE SINGLE FILE SOLUTION
import React, { useState, useCallback, useMemo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  ScrollView,
  Alert 
} from 'react-native';

// ===== TYPES =====
type Course = 'Starters' | 'Mains' | 'Desserts' | 'Drinks';

interface MenuItem {
  id: string;
  dishName: string;
  description: string;
  course: Course;
  price: number;
}

interface AveragePrice {
  course: Course;
  average: number;
  count: number;
}

// ===== DATA =====
const COURSES: Course[] = ['Starters', 'Mains', 'Desserts', 'Drinks'];

// ===== UTILITIES =====
const calculateAveragePrices = (menuItems: MenuItem[]): AveragePrice[] => {
  return COURSES.map(course => {
    const courseItems = menuItems.filter(item => item.course === course);
    const total = courseItems.reduce((sum, item) => sum + item.price, 0);
    const average = courseItems.length > 0 ? total / courseItems.length : 0;
    
    return {
      course,
      average,
      count: courseItems.length
    };
  });
};

const filterMenuItems = (menuItems: MenuItem[], selectedCourse: Course | 'All'): MenuItem[] => {
  if (selectedCourse === 'All') {
    return menuItems;
  }
  return menuItems.filter(item => item.course === selectedCourse);
};

// ===== COMPONENTS =====
const MenuItemCard = ({ item, onRemove, showRemoveButton = false }: any) => {
  const handleRemove = () => {
    Alert.alert(
      'Remove Item',
      `Are you sure you want to remove ${item.dishName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => onRemove && onRemove(item.id)
        }
      ]
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.dishName}>{item.dishName}</Text>
        <Text style={styles.description}>{item.description}</Text>
        <View style={styles.details}>
          <Text style={styles.course}>{item.course}</Text>
          <Text style={styles.price}>R{item.price.toFixed(2)}</Text>
        </View>
      </View>
      {showRemoveButton && onRemove && (
        <TouchableOpacity style={styles.removeButton} onPress={handleRemove}>
          <Text style={styles.removeButtonText}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const CourseFilter = ({ selectedCourse, onCourseSelect }: any) => {
  const allCourses: (Course | 'All')[] = ['All', ...COURSES];

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.filterContainer}
      contentContainerStyle={styles.filterContentContainer}
    >
      {allCourses.map((course) => (
        <TouchableOpacity
          key={course}
          style={[
            styles.filterButton,
            selectedCourse === course && styles.selectedFilterButton,
          ]}
          onPress={() => onCourseSelect(course)}
        >
          <Text
            style={[
              styles.filterButtonText,
              selectedCourse === course && styles.selectedFilterButtonText,
            ]}
          >
            {course}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

// ===== SCREENS =====
const HomeScreen = ({ menuItems, navigation, onRemoveItem }: any) => {
  const averagePrices: AveragePrice[] = calculateAveragePrices(menuItems);

  const renderAveragePrice = ({ item }: { item: AveragePrice }) => (
    <View style={styles.averageItem}>
      <Text style={styles.courseName}>{item.course}</Text>
      <Text style={styles.averagePrice}>
        {item.count > 0 ? `R${item.average.toFixed(2)}` : 'No items'}
      </Text>
      <Text style={styles.itemCount}>({item.count} items)</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Christoffel's Menu</Text>
      
      {/* Statistics Section */}
      <View style={styles.statsSection}>
        <Text style={styles.statsTitle}>Menu Statistics</Text>
        <Text style={styles.totalItems}>Total Menu Items: {menuItems.length}</Text>
        
        <Text style={styles.averageTitle}>Average Prices by Course:</Text>
        <FlatList
          data={averagePrices}
          renderItem={renderAveragePrice}
          keyExtractor={(item) => item.course}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.averageList}
        />
      </View>

      {/* Navigation Buttons */}
      <View style={styles.navigationButtons}>
        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigation.navigate('AddMenuItem')}
        >
          <Text style={styles.navButtonText}>Add Menu Item</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigation.navigate('Filter')}
        >
          <Text style={styles.navButtonText}>Filter Menu</Text>
        </TouchableOpacity>
      </View>

      {/* Menu Items List */}
      <View style={styles.menuSection}>
        <Text style={styles.menuTitle}>Current Menu</Text>
        {menuItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No menu items yet.</Text>
            <Text style={styles.emptyStateSubtext}>
              Tap "Add Menu Item" to get started!
            </Text>
          </View>
        ) : (
          <FlatList
            data={menuItems}
            renderItem={({ item }) => (
              <MenuItemCard item={item} />
            )}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
};

const AddMenuItemScreen = ({ menuItems, onAddItem, onRemoveItem, navigation }: any) => {
  const [dishName, setDishName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course>(COURSES[0]);
  const [price, setPrice] = useState('');

  const handleAddItem = () => {
    if (!dishName.trim()) {
      Alert.alert('Error', 'Please enter a dish name');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    const newItem = {
      dishName: dishName.trim(),
      description: description.trim(),
      course: selectedCourse,
      price: parseFloat(price),
    };

    onAddItem(newItem);
    
    // Reset form
    setDishName('');
    setDescription('');
    setPrice('');
    
    Alert.alert('Success', 'Menu item added successfully!');
  };

  const handleRemoveItem = (id: string) => {
    onRemoveItem(id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add Menu Item</Text>
      
      <ScrollView style={styles.formContainer}>
        {/* Add Item Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Dish Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter dish name"
            value={dishName}
            onChangeText={setDishName}
          />

          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Course *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.courseContainer}>
              {COURSES.map((course) => (
                <TouchableOpacity
                  key={course}
                  style={[
                    styles.courseButton,
                    selectedCourse === course && styles.selectedCourseButton,
                  ]}
                  onPress={() => setSelectedCourse(course)}
                >
                  <Text
                    style={[
                      styles.courseButtonText,
                      selectedCourse === course && styles.selectedCourseButtonText,
                    ]}
                  >
                    {course}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.label}>Price (R) *</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
          />

          <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
            <Text style={styles.addButtonText}>Add to Menu</Text>
          </TouchableOpacity>
        </View>

        {/* Current Menu Items with Remove Option */}
        <View style={styles.currentMenuSection}>
          <Text style={styles.sectionTitle}>
            Current Menu Items ({menuItems.length})
          </Text>
          {menuItems.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No menu items yet</Text>
            </View>
          ) : (
            <FlatList
              data={menuItems}
              renderItem={({ item }) => (
                <MenuItemCard 
                  item={item} 
                  onRemove={handleRemoveItem}
                  showRemoveButton={true}
                />
              )}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* Back to Home Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
};

const FilterScreen = ({ menuItems, navigation }: any) => {
  const [selectedCourse, setSelectedCourse] = useState<Course | 'All'>('All');

  const filteredItems = useMemo(() => {
    return filterMenuItems(menuItems, selectedCourse);
  }, [menuItems, selectedCourse]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Filter Menu</Text>
      
      {/* Course Filter */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Filter by Course:</Text>
        <CourseFilter 
          selectedCourse={selectedCourse}
          onCourseSelect={setSelectedCourse}
        />
      </View>

      {/* Results */}
      <View style={styles.resultsSection}>
        <Text style={styles.resultsTitle}>
          {selectedCourse === 'All' ? 'All Menu Items' : `${selectedCourse} Items`}
          <Text style={styles.resultsCount}> ({filteredItems.length})</Text>
        </Text>

        {filteredItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {menuItems.length === 0 
                ? 'No menu items available. Add some items first!'
                : `No ${selectedCourse.toLowerCase()} items found.`
              }
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            renderItem={({ item }) => <MenuItemCard item={item} />}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            style={styles.menuList}
          />
        )}
      </View>

      {/* Back to Home Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
};

// ===== MAIN APP COMPONENT =====
const Stack = createStackNavigator();

export default function App() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const handleAddItem = useCallback((newItem: Omit<MenuItem, 'id'>) => {
    const menuItem: MenuItem = {
      ...newItem,
      id: Math.random().toString(36).substr(2, 9),
    };
    setMenuItems(prev => [...prev, menuItem]);
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setMenuItems(prev => prev.filter(item => item.id !== id));
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: 'white',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          options={{ title: "Christoffel's Menu" }}
        >
          {(props) => (
            <HomeScreen 
              {...props}
              menuItems={menuItems}
              onRemoveItem={handleRemoveItem}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen 
          name="AddMenuItem" 
          options={{ title: 'Add Menu Item' }}
        >
          {(props) => (
            <AddMenuItemScreen 
              {...props}
              menuItems={menuItems}
              onAddItem={handleAddItem}
              onRemoveItem={handleRemoveItem}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen 
          name="Filter" 
          options={{ title: 'Filter Menu' }}
        >
          {(props) => (
            <FilterScreen 
              {...props}
              menuItems={menuItems}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ===== STYLES =====
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  statsSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  totalItems: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  averageTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  averageList: {
    marginBottom: -8,
  },
  averageItem: {
    alignItems: 'center',
    marginRight: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    minWidth: 100,
  },
  courseName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  averagePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
  },
  itemCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  navButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  menuSection: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
  },
  form: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  courseContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  courseButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  selectedCourseButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  courseButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
  },
  selectedCourseButtonText: {
    color: 'white',
  },
  addButton: {
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  currentMenuSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  backButton: {
    backgroundColor: '#6c757d',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  filterSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  filterContainer: {
    marginVertical: 16,
  },
  filterContentContainer: {
    paddingHorizontal: 4,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  selectedFilterButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
  },
  selectedFilterButtonText: {
    color: 'white',
  },
  resultsSection: {
    flex: 1,
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  resultsCount: {
    color: '#007AFF',
  },
  menuList: {
    flex: 1,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    flex: 1,
  },
  dishName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  course: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
  },
  removeButton: {
    backgroundColor: '#dc3545',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  removeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});