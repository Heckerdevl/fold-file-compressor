export const algorithmDetails = {
  lzw: {
    title: 'LZW', overview: 'Encode repeated byte sequences with 9–16 bit dictionary codes.',
    howItWorks: ['Start with 256 byte values', 'Add longer phrases as they appear', 'Stop adding entries at 65,536 codes'],
    advantages: ['Reconstructs the dictionary during decoding'],
    disadvantages: ['Short or random inputs can grow'],
    complexity: 'Expected linear time with a bounded dictionary'
  },
  huffman: {
    title: 'Huffman Coding',
    overview: 'Huffman coding is a lossless data compression algorithm that uses variable-length prefix codes based on the frequency of characters in the input.',
    howItWorks: [
      'Count the frequency of each character in the input',
      'Build a binary tree with characters as leaves, ordered by frequency',
      'Assign shorter codes to more frequent characters',
      'Replace each character with its corresponding code'
    ],
    advantages: [
      'Optimal for known character frequencies',
      'No information loss (lossless)',
      'Works well with text and structured data'
    ],
    disadvantages: [
      'Requires two passes through the data',
      'Overhead of storing the frequency table',
      'Not effective for random or already compressed data'
    ],
    complexity: 'Time: O(n), Space: O(n)'
  },
  rle: {
    title: 'Run-Length Encoding (RLE)',
    overview: 'RLE is a simple form of lossless data compression that replaces sequences of identical characters with a count followed by the character.',
    howItWorks: [
      'Scan the input data sequentially',
      'Count consecutive identical characters',
      'Replace runs with count + character pairs',
      'Single characters are represented as count of 1'
    ],
    advantages: [
      'Very simple to implement',
      'Fast compression and decompression',
      'Excellent for data with many repeated values',
      'Works well with simple graphics and images'
    ],
    disadvantages: [
      'Can increase size if data has few repetitions',
      'Not suitable for random data',
      'Limited compression ratio for complex data'
    ],
    complexity: 'Time: O(n), Space: O(1)'
  },
  lz77: {
    title: 'LZ77 (Lempel-Ziv 1977)',
    overview: 'LZ77 is a dictionary-based compression algorithm that uses a sliding window to find repeated sequences and replace them with references.',
    howItWorks: [
      'Maintain a sliding window of recent data',
      'Search for the longest match in the window',
      'Replace matches with (distance, length) tuples',
      'Move the window forward and repeat'
    ],
    advantages: [
      'Good general-purpose compression',
      'Adapts to data patterns automatically',
      'Forms basis for many modern algorithms (deflate, gzip)',
      'Works well with various data types'
    ],
    disadvantages: [
      'More complex than simpler algorithms',
      'Compression ratio depends on window size',
      'Slower than RLE for simple patterns'
    ],
    complexity: 'Time: O(n) with bounded search, Space: O(window size)'
  }
};


