const Pair = require('../models/Pair');

function generatePairs(tokens) {
  const pairs = [];
  for (let i = 0; i < tokens.length; i++) {
    for (let j = 0; j < tokens.length; j++) {
      if (i !== j) {
        pairs.push(new Pair(tokens[i], tokens[j]));
      }
    }
  }
  return pairs;
}

module.exports = { generatePairs }; 