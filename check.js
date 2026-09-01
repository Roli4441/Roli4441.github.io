'use strict';

// Answer checking for station steps. Works both as a browser global
// (window.GNCheck) and as a CommonJS module (require('./check.js')).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GNCheck = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  // step: the config entry for this step.
  // given: for 'single' a number index (or null); for 'multi' an array of
  //        indices; ignored for 'text' and 'map'.
  function checkAnswer(step, given) {
    if (!step) return false;

    if (step.type === 'text' || step.type === 'map') {
      return true;
    }

    if (step.type === 'single') {
      if (typeof given !== 'number') return false;
      return (step.correct || []).indexOf(given) !== -1;
    }

    if (step.type === 'multi') {
      if (!Array.isArray(given)) return false;
      var correct = step.correct || [];
      var givenSet = new Set(given);
      var correctSet = new Set(correct);
      if (givenSet.size !== correctSet.size) return false;
      var ok = true;
      correctSet.forEach(function (v) {
        if (!givenSet.has(v)) ok = false;
      });
      return ok;
    }

    return false;
  }

  return { checkAnswer: checkAnswer };
});
