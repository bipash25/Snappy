#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

class Calculator {
private:
    vector<double> history;
    
public:
    double add(double a, double b) {
        double result = a + b;
        history.push_back(result);
        return result;
    }
    
    double subtract(double a, double b) {
        double result = a - b;
        history.push_back(result);
        return result;
    }
    
    double multiply(double a, double b) {
        double result = a * b;
        history.push_back(result);
        return result;
    }
    
    double divide(double a, double b) {
        if (b == 0) {
            cout << "Error: Division by zero!" << endl;
            return 0;
        }
        double result = a / b;
        history.push_back(result);
        return result;
    }
    
    void showHistory() {
        cout << "Calculation History:" << endl;
        for (size_t i = 0; i < history.size(); i++) {
            cout << i + 1 << ": " << history[i] << endl;
        }
    }
};

int main() {
    Calculator calc;
    
    cout << "=== Snappy IDE C++ Test - Calculator ===" << endl;
    
    // Test basic operations
    cout << "10 + 5 = " << calc.add(10, 5) << endl;
    cout << "20 - 3 = " << calc.subtract(20, 3) << endl;
    cout << "6 * 7 = " << calc.multiply(6, 7) << endl;
    cout << "100 / 4 = " << calc.divide(100, 4) << endl;
    
    // Test error handling
    cout << "50 / 0 = " << calc.divide(50, 0) << endl;
    
    // Show calculation history
    calc.showHistory();
    
    cout << "\nC++ compilation and execution successful!" << endl;
    
    return 0;
}