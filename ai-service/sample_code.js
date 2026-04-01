// Sample JavaScript code for testing the Synaptrace analysis engine.
// This file demonstrates common JavaScript patterns.

const fibonacci = (n) => {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
};

const quicksort = (arr) => {
    if (arr.length <= 1) return arr;
    
    const pivot = arr[Math.floor(arr.length / 2)];
    const left = arr.filter(x => x < pivot);
    const middle = arr.filter(x => x === pivot);
    const right = arr.filter(x => x > pivot);
    
    return [...quicksort(left), ...middle, ...quicksort(right)];
};

class DataProcessor {
    constructor(name) {
        this.name = name;
        this.data = [];
    }
    
    addItem(item) {
        this.data.push(item);
    }
    
    getAverage() {
        if (this.data.length === 0) return 0;
        return this.data.reduce((a, b) => a + b, 0) / this.data.length;
    }
    
    process() {
        return this.data.map(item => item * 2);
    }
}

const main = () => {
    console.log('Fibonacci(10):', fibonacci(10));
    
    const numbers = [64, 34, 25, 12, 22, 11, 90];
    console.log('Sorted:', quicksort(numbers));
    
    const processor = new DataProcessor('test');
    for (let i = 0; i < 5; i++) {
        processor.addItem(i * 10);
    }
    
    console.log('Average:', processor.getAverage());
    console.log('Processed:', processor.process());
};

main();
