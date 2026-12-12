// Pre-authored display records for exact synthetic inputs. Loaded only from a submitted review.
window.syntheticFeedback = {
  p1: {
    standard: {
      working: ["6x/6 = 42/6\nx = 7"],
      finalOnlyWorking: "6x = 42\nx = 7",
      final: "7",
      criteria: [
        ["Divide both sides by 6", "working", "The working shows division by 6 on both sides."],
        ["State the value", "final", "The typed answer gives the requested value."]
      ],
      solution: "Divide both sides by 6 to obtain x = 7."
    },
    alternative: {
      working: ["6 × 7 = 42. Since 6x is strictly increasing, 7 is the only solution."],
      final: "7",
      criteria: [
        ["Verify the solution and show uniqueness", "working", "Substituting 7 satisfies the equation, and strict increase means there is only one solution."],
        ["State the value", "final", "The typed answer gives the requested value."]
      ]
    },
    zero: "8"
  },
  p2: {
    standard: {
      working: ["3 × 5 + 4 = 19"], final: "19",
      criteria: [
        ["Substitute the input", "working", "The working substitutes 5 into the expression."],
        ["State the output", "final", "The typed answer gives the requested output."]
      ]
    }
  },
  a: {
    conflict: {
      working: "The two values are −4 and 4.", final: "−1, 7",
      pendingCriterion: {
        title: "Give both solutions",
        fields: ["working", "final"],
        reason: "The working and typed final give different conclusions. Review is needed before marking can finish.",
        mark: null
      },
      repaired: [["Give both solutions", "final", "Both solutions appear in the active final answer."]]
    },
    pending: {
      working: "The two values are 4 units either side of 3.\nThat gives −1 and 7.", final: "−1, 7",
      initial: [["Give both solutions", "final", "Both solutions appear in the typed final."]],
      remaining: [
        ["Interpret the absolute value as distance from 3", "working", "The working identifies the points 4 units from 3 in either direction."],
        ["Find the two values", "working", "The working locates −1 and 7 at that distance."]
      ]
    }
  },
  b: { zero: "9" },
  d: { withdrawn: "40" },
  e: {
    standard: {
      working: ["dy/dx = 2x", "dy/dx = 2x\n2 × 3 = 6"], final: "6",
      criteria: [["Find the derivative", "working", "The working gives the derivative of x² as 2x."],
        ["State the gradient", "final", "The typed result gives the gradient."]]
    }
  },
  mcq: { standard: { final: "B", criteria: [["Select the matching value", "final", "The recorded selection is B."]] }, zero: "A" },
  table: {
    standard: {
      working: ["(11 − 5)/(4 − 2) = 3"], final: "3",
      criteria: [["Compare changes", "working", "The working uses the change in output divided by the change in input."],
        ["State the rate", "final", "The typed answer states the rate."]]
    }
  }
};
