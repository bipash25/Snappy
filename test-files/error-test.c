#include <stdio.h>

// This file contains intentional errors to test error handling

int main() {
    printf("Testing error handling...\n");
    
    // Syntax error - missing semicolon
    int x = 10
    
    // Undefined variable
    printf("Value: %d\n", undefined_var);
    
    // Missing return statement warning
}

// Extra function with error
void broken_function() {
    // Missing declaration
    missing_function();
}