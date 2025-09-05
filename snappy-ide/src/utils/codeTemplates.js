// C/C++ Code Templates for Snappy IDE

export const codeTemplates = {
  c: {
    basic: {
      name: 'Basic C Program',
      description: 'Simple C program with main function',
      content: `#include <stdio.h>
#include <stdlib.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`
    },
    
    input_output: {
      name: 'Input/Output Program',
      description: 'C program with user input and output',
      content: `#include <stdio.h>
#include <stdlib.h>

int main() {
    int num;
    char name[100];
    
    printf("Enter your name: ");
    fgets(name, sizeof(name), stdin);
    
    printf("Enter a number: ");
    scanf("%d", &num);
    
    printf("Hello, %s", name);
    printf("You entered: %d\\n", num);
    
    return 0;
}`
    },
    
    array_operations: {
      name: 'Array Operations',
      description: 'Basic array operations in C',
      content: `#include <stdio.h>
#include <stdlib.h>

#define MAX_SIZE 100

int main() {
    int arr[MAX_SIZE];
    int size, i, sum = 0;
    
    printf("Enter the size of array (max %d): ", MAX_SIZE);
    scanf("%d", &size);
    
    // Input array elements
    printf("Enter %d elements:\\n", size);
    for (i = 0; i < size; i++) {
        scanf("%d", &arr[i]);
        sum += arr[i];
    }
    
    // Display array
    printf("Array elements: ");
    for (i = 0; i < size; i++) {
        printf("%d ", arr[i]);
    }
    
    printf("\\nSum of elements: %d\\n", sum);
    printf("Average: %.2f\\n", (float)sum / size);
    
    return 0;
}`
    },
    
    functions: {
      name: 'Functions Example',
      description: 'C program demonstrating functions',
      content: `#include <stdio.h>
#include <stdlib.h>

// Function declarations
int add(int a, int b);
int multiply(int a, int b);
void displayMenu();
int factorial(int n);

int main() {
    int choice, num1, num2, result;
    
    while (1) {
        displayMenu();
        scanf("%d", &choice);
        
        switch (choice) {
            case 1:
                printf("Enter two numbers: ");
                scanf("%d %d", &num1, &num2);
                result = add(num1, num2);
                printf("Result: %d\\n", result);
                break;
                
            case 2:
                printf("Enter two numbers: ");
                scanf("%d %d", &num1, &num2);
                result = multiply(num1, num2);
                printf("Result: %d\\n", result);
                break;
                
            case 3:
                printf("Enter a number: ");
                scanf("%d", &num1);
                result = factorial(num1);
                printf("Factorial of %d is %d\\n", num1, result);
                break;
                
            case 4:
                printf("Goodbye!\\n");
                exit(0);
                
            default:
                printf("Invalid choice!\\n");
        }
        printf("\\n");
    }
    
    return 0;
}

// Function definitions
void displayMenu() {
    printf("=== Calculator Menu ===\\n");
    printf("1. Add two numbers\\n");
    printf("2. Multiply two numbers\\n");
    printf("3. Calculate factorial\\n");
    printf("4. Exit\\n");
    printf("Enter your choice: ");
}

int add(int a, int b) {
    return a + b;
}

int multiply(int a, int b) {
    return a * b;
}

int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`
    },
    
    structures: {
      name: 'Structures Example',
      description: 'C program using structures',
      content: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Structure definition
struct Student {
    int id;
    char name[100];
    float marks[3];
    float average;
};

// Function declarations
void inputStudent(struct Student *s);
void calculateAverage(struct Student *s);
void displayStudent(struct Student s);
void displayAllStudents(struct Student students[], int count);

int main() {
    struct Student students[10];
    int count = 0;
    int choice;
    
    while (1) {
        printf("\\n=== Student Management System ===\\n");
        printf("1. Add Student\\n");
        printf("2. Display All Students\\n");
        printf("3. Exit\\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);
        
        switch (choice) {
            case 1:
                if (count < 10) {
                    inputStudent(&students[count]);
                    calculateAverage(&students[count]);
                    count++;
                    printf("Student added successfully!\\n");
                } else {
                    printf("Maximum students limit reached!\\n");
                }
                break;
                
            case 2:
                if (count > 0) {
                    displayAllStudents(students, count);
                } else {
                    printf("No students found!\\n");
                }
                break;
                
            case 3:
                printf("Goodbye!\\n");
                exit(0);
                
            default:
                printf("Invalid choice!\\n");
        }
    }
    
    return 0;
}

void inputStudent(struct Student *s) {
    printf("Enter student ID: ");
    scanf("%d", &s->id);
    
    printf("Enter student name: ");
    getchar(); // consume newline
    fgets(s->name, sizeof(s->name), stdin);
    s->name[strcspn(s->name, "\\n")] = 0; // remove newline
    
    printf("Enter marks for 3 subjects: ");
    for (int i = 0; i < 3; i++) {
        scanf("%f", &s->marks[i]);
    }
}

void calculateAverage(struct Student *s) {
    float sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += s->marks[i];
    }
    s->average = sum / 3.0;
}

void displayStudent(struct Student s) {
    printf("ID: %d, Name: %s, Average: %.2f\\n", 
           s.id, s.name, s.average);
}

void displayAllStudents(struct Student students[], int count) {
    printf("\\n=== All Students ===\\n");
    for (int i = 0; i < count; i++) {
        printf("%d. ", i + 1);
        displayStudent(students[i]);
    }
}`
    }
  },
  
  cpp: {
    basic: {
      name: 'Basic C++ Program',
      description: 'Simple C++ program with main function',
      content: `#include <iostream>
#include <string>

using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`
    },
    
    class_example: {
      name: 'Class Example',
      description: 'C++ program demonstrating classes',
      content: `#include <iostream>
#include <string>

using namespace std;

class Rectangle {
private:
    double length;
    double width;
    
public:
    // Constructor
    Rectangle(double l = 0, double w = 0) : length(l), width(w) {}
    
    // Setter methods
    void setLength(double l) {
        if (l >= 0) length = l;
        else cout << "Invalid length!" << endl;
    }
    
    void setWidth(double w) {
        if (w >= 0) width = w;
        else cout << "Invalid width!" << endl;
    }
    
    // Getter methods
    double getLength() const { return length; }
    double getWidth() const { return width; }
    
    // Calculate area
    double getArea() const {
        return length * width;
    }
    
    // Calculate perimeter
    double getPerimeter() const {
        return 2 * (length + width);
    }
    
    // Display rectangle info
    void display() const {
        cout << "Rectangle: " << length << " x " << width << endl;
        cout << "Area: " << getArea() << endl;
        cout << "Perimeter: " << getPerimeter() << endl;
    }
};

int main() {
    Rectangle rect1(5.0, 3.0);
    Rectangle rect2;
    
    cout << "Rectangle 1:" << endl;
    rect1.display();
    
    cout << "\\nRectangle 2 (default):" << endl;
    rect2.display();
    
    // Modify rectangle 2
    rect2.setLength(4.0);
    rect2.setWidth(2.0);
    
    cout << "\\nRectangle 2 (modified):" << endl;
    rect2.display();
    
    return 0;
}`
    },
    
    stl_example: {
      name: 'STL Containers',
      description: 'C++ program using STL containers',
      content: `#include <iostream>
#include <vector>
#include <map>
#include <string>
#include <algorithm>

using namespace std;

int main() {
    // Vector example
    vector<int> numbers = {5, 2, 8, 1, 9, 3};
    
    cout << "Original vector: ";
    for (int num : numbers) {
        cout << num << " ";
    }
    cout << endl;
    
    // Sort the vector
    sort(numbers.begin(), numbers.end());
    
    cout << "Sorted vector: ";
    for (int num : numbers) {
        cout << num << " ";
    }
    cout << endl;
    
    // Map example
    map<string, int> scores;
    scores["Alice"] = 95;
    scores["Bob"] = 87;
    scores["Charlie"] = 92;
    scores["Diana"] = 98;
    
    cout << "\\nStudent Scores:" << endl;
    for (const auto& pair : scores) {
        cout << pair.first << ": " << pair.second << endl;
    }
    
    // Find maximum element
    auto maxIt = max_element(numbers.begin(), numbers.end());
    cout << "\\nMaximum element: " << *maxIt << endl;
    
    // Count elements greater than 5
    int count = count_if(numbers.begin(), numbers.end(), 
                        [](int x) { return x > 5; });
    cout << "Elements greater than 5: " << count << endl;
    
    return 0;
}`
    },
    
    file_operations: {
      name: 'File Operations',
      description: 'C++ program for file input/output',
      content: `#include <iostream>
#include <fstream>
#include <string>
#include <vector>

using namespace std;

void writeToFile() {
    ofstream outFile("sample.txt");
    
    if (outFile.is_open()) {
        outFile << "Hello, File I/O!" << endl;
        outFile << "This is line 2." << endl;
        outFile << "Numbers: ";
        for (int i = 1; i <= 5; i++) {
            outFile << i << " ";
        }
        outFile << endl;
        outFile.close();
        cout << "Data written to sample.txt" << endl;
    } else {
        cout << "Error opening file for writing!" << endl;
    }
}

void readFromFile() {
    ifstream inFile("sample.txt");
    string line;
    
    if (inFile.is_open()) {
        cout << "\\nReading from sample.txt:" << endl;
        while (getline(inFile, line)) {
            cout << line << endl;
        }
        inFile.close();
    } else {
        cout << "Error opening file for reading!" << endl;
    }
}

void appendToFile() {
    ofstream outFile("sample.txt", ios::app);
    
    if (outFile.is_open()) {
        outFile << "This line was appended!" << endl;
        outFile.close();
        cout << "Data appended to sample.txt" << endl;
    } else {
        cout << "Error opening file for appending!" << endl;
    }
}

int main() {
    int choice;
    
    while (true) {
        cout << "\\n=== File Operations Menu ===" << endl;
        cout << "1. Write to file" << endl;
        cout << "2. Read from file" << endl;
        cout << "3. Append to file" << endl;
        cout << "4. Exit" << endl;
        cout << "Enter your choice: ";
        cin >> choice;
        
        switch (choice) {
            case 1:
                writeToFile();
                break;
            case 2:
                readFromFile();
                break;
            case 3:
                appendToFile();
                break;
            case 4:
                cout << "Goodbye!" << endl;
                return 0;
            default:
                cout << "Invalid choice!" << endl;
        }
    }
    
    return 0;
}`
    }
  }
};

// Function to get template by language and key
export const getTemplate = (language, templateKey) => {
  return codeTemplates[language]?.[templateKey] || null;
};

// Function to get all templates for a language
export const getLanguageTemplates = (language) => {
  return codeTemplates[language] || {};
};

// Function to get all available languages
export const getAvailableLanguages = () => {
  return Object.keys(codeTemplates);
};