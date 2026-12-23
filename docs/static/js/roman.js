// Writes Devanagari or Gujarati lyrics in English letters. It is a reading aid, so spellings are approximate.
"use strict";
window.toRoman = (() => {
  const CONSONANTS = {क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n", ट: "t", ठ: "th",
    ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n", प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y",
    र: "r", ल: "l", ळ: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h"};
  const NUKTA = {ड: "r", ढ: "rh", ज: "z", फ: "f", क: "q", ख: "kh", ग: "g"};
  const VOWELS = {अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o"};
  const SIGNS = {"ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o"};

  function word(text, dropShortA) {
    const parts = []; // {c: consonant, v: vowel, soft: true when the vowel is the unwritten "a"}
    const letters = [...text];
    for (let i = 0; i < letters.length; i++) {
      const letter = letters[i];
      const last = parts[parts.length - 1];
      if (CONSONANTS[letter]) {
        let c = CONSONANTS[letter];
        if (letters[i + 1] === "़") { c = NUKTA[letter] || c; i++; }
        if (letter === "ज" && letters[i + 1] === "्" && letters[i + 2] === "ञ") { c = "gy"; i += 2; }
        parts.push({c, v: "a", soft: true});
      } else if (SIGNS[letter] && last) {
        last.v = SIGNS[letter]; last.soft = false;
      } else if (letter === "्" && last) {
        last.v = ""; last.soft = false;
      } else if (VOWELS[letter]) {
        parts.push({c: "", v: VOWELS[letter], soft: false});
      } else if (letter === "ॐ") {
        parts.push({c: "", v: "Om", soft: false});
      } else if ((letter === "ं" || letter === "ँ") && last) {
        const next = CONSONANTS[letters[i + 1]] || "";
        last.v += /^[pbm]/.test(next) || (!dropShortA && !next) ? "m" : "n"; last.soft = false;
      } else if (letter === "ः" && last) {
        last.v += "h"; last.soft = false;
      } else if (letter === "ऽ") {
        parts.push({c: "'", v: "", soft: false});
      }
    }
    if (dropShortA && parts.length > 1) {
      // Spoken Hindi drops the unwritten "a" at the end of a word and between two voiced syllables.
      const end = parts[parts.length - 1];
      const beforeEnd = parts[parts.length - 2];
      if (end.soft && beforeEnd.v) end.v = "";
      for (let i = parts.length - 2; i > 0; i--) {
        if (parts[i].soft && parts[i].v && parts[i - 1].v && parts[i + 1].v && parts[i + 1].c) parts[i].v = "";
      }
    }
    return parts.map(part => part.c + part.v).join("").replace(/aa$/, "a").replace(/chchh/g, "chchh");
  }
  return (text, language) => text.normalize("NFD")
    // Gujarati letters sit in the same order as Devanagari, 0x180 places later.
    .replace(/[\u0A81-\u0AEF]/g, letter => String.fromCharCode(letter.charCodeAt(0) - 0x180))
    .replace(/[\u0966-\u096F]/g, digit => String(digit.charCodeAt(0) - 0x966))
    .replace(/[\u0900-\u0963]+/g, part => word(part, language !== "Sanskrit"))
    .replace(/॥/g, "||").replace(/।/g, "|");
})();
