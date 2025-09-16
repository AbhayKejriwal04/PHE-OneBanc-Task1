const Javascript = require('./javascript');
const path = ('./master_data.csv');

class Child {
    getMasterDataFilePath() {
        return path;
    }

    readFileData() {
        return Javascript.readCsv(this.getMasterDataFilePath());
    }

    writeFile(dataRows) {
        return Javascript.writeFile('output.csv', dataRows);
    }


    extractOtp(message) {
        const checkDigit = (c) => c >= '0' && c <= '9';

        if (!message || typeof message !== 'string') {
            return "nan";
        }
        
        let s = message.toLowerCase();
        
        // dash removal using regex (faster than loop)
        s = s.replace(/(\d)-(\d)/g, '$1$2');
        
        // Combined delimiter set for faster lookup
        const delimiterSet = new Set([',','<', '>' , '#', ' ', '-', ':', '.', '(',  ')']);
        
        // Pre-defined sets (moved outside for reusability if called multiple times)
        const keywords = new Set([
            "otp", "verification", "code", "pin", "password", "use", "enter", "verify", 
        ]);
        
        const negativeKeywords = new Set([
            "rs", "amount", "balance", "card", "transaction",   
        ]);
        
        const popularPrevWords = new Set([
            "is", "otp", "login", "code", 'refuse',
        ]);
        
        const negativePrevWords = new Set([
            "ending", "orenics", 'card' ,'rs',
        ]);
        
        // tokenization
        const words = [];
        let currentWord = "";
        
        for(let i = 0; i < s.length; i++) {
            const ch = s[i];
            if(delimiterSet.has(ch)) {
                if(currentWord) {
                    words.push(currentWord);
                    currentWord = "";
                }
            } else {
                currentWord += ch;
            }
        }
        
        // the last word
        if(currentWord) {
            words.push(currentWord);
        }
        
        // Check for keywords first
        let hasKeyword = false;
        for(const word of words) {
            if(keywords.has(word)) {
                hasKeyword = true;
            }
        }
        
        if(!hasKeyword) {
            return "nan";
        }
        
        // Optimized candidate collection with early filtering
        const candidates = [];
        
        for(let i = 0; i < words.length; i++) {
            const word = words[i];
            
            // Quick length and digit checks first
            if(word.length < 4 || word.length > 8 ) {
                continue;
            }
                        
            // Skip negative previous words 
            if(negativePrevWords.has(words[i-1])) {
                continue;
            }
            // Check if all are digits 
            let isAllDigits = true;
            for(const c of word) {
                if(!checkDigit(c)) {
                    isAllDigits = false;
                }
            }
            
            if(!isAllDigits) {
                continue;
            }
            // Calculate priority efficiently
            let priority = 0;
            
            // Previous word bonus
            if(popularPrevWords.has(words[i-1])) {
                priority += 100;
            }
            
            // Context penalty (check surrounding words)
            const startIdx = Math.max(0, i-1);
            const endIdx = Math.min(words.length-1, i+1);
            
            for(let j = startIdx; j <= endIdx; j++) {
                if(j !== i && negativeKeywords.has(words[j])) {
                    priority -= 75;
                }
            }
            
            // Length bonus (simplified)
            priority += word.length >= 6 ? 50 : 25;
            
            candidates.push({candidate: word, priority});
        }
        
        // Return best candidate or "nan"
        if(candidates.length === 0) {
            return "nan";
        }
        
        // Find max priority candidate (avoid full sort for single result)
        let bestCandidate = candidates[0];
        for(let i = 1; i < candidates.length; i++) {
            if(candidates[i].priority > bestCandidate.priority || 
                ( i > bestCandidate.index)) {
                bestCandidate = candidates[i];
            }
        }
        return bestCandidate.candidate;
    }

}
module.exports = Child;
