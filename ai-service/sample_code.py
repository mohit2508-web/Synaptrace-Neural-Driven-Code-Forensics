"""
Sample Python code for testing the Synaptrace analysis engine.
This file contains examples of code patterns that might be detected.
"""

def calculate_fibonacci(n):
    """
    Calculate the nth Fibonacci number using dynamic programming.
    This demonstrates a common algorithmic pattern.
    """
    if n <= 1:
        return n
    
    fib = [0] * (n + 1)
    fib[1] = 1
    
    for i in range(2, n + 1):
        fib[i] = fib[i-1] + fib[i-2]
    
    return fib[n]

def quicksort(arr):
    """
    Classic quicksort implementation with Lomuto partition scheme.
    """
    if len(arr) <= 1:
        return arr
    
    pivot = arr[-1]
    left = [x for x in arr[:-1] if x <= pivot]
    right = [x for x in arr[:-1] if x > pivot]
    
    return quicksort(left) + [pivot] + quicksort(right)

class DataProcessor:
    """
    A sample data processing class demonstrating OOP patterns.
    """
    
    def __init__(self, name):
        self.name = name
        self.data = []
    
    def add_item(self, item):
        self.data.append(item)
    
    def get_average(self):
        if not self.data:
            return 0
        return sum(self.data) / len(self.data)
    
    def process(self):
        result = []
        for item in self.data:
            processed = item * 2
            result.append(processed)
        return result

def main():
    """
    Main entry point for the script.
    """
    print("Fibonacci(10):", calculate_fibonacci(10))
    
    numbers = [64, 34, 25, 12, 22, 11, 90]
    print("Sorted:", quicksort(numbers))
    
    processor = DataProcessor("test")
    for i in range(5):
        processor.add_item(i * 10)
    
    print("Average:", processor.get_average())
    print("Processed:", processor.process())

if __name__ == "__main__":
    main()
