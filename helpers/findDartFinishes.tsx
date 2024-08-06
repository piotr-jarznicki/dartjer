// @ts-nocheck

export const findDartFinishes = (points) => {
  // Sprawdzenie "bogey numbers"
  const bogeyNumbers = [159, 162, 163, 165, 166, 168, 169]
  if (
    points > 170 ||
    points < 2 ||
    points % 2 !== 0 ||
    bogeyNumbers.includes(points)
  ) {
    return [] // Nie ma możliwych zakończeń
  }

  const singles = Array.from({ length: 20 }, (_, i) => i + 1)
  const doubles = singles.map((n) => n * 2)
  const triples = singles.map((n) => n * 3)
  const specialScores = [25, 50] // Bull i Bull's Eye

  const allScores = [...singles, ...doubles, ...triples, ...specialScores]
  const finishes = []

  // Funkcja pomocnicza do generowania kombinacji rzutów
  function generateCombinations(remainingPoints, throws, combination = []) {
    if (throws === 0) {
      if (
        remainingPoints === 0 &&
        combination.length > 0 &&
        combination[combination.length - 1].startsWith('D')
      ) {
        finishes.push(combination.join(' '))
      }
      return
    }
    for (const score of allScores) {
      if (score <= remainingPoints) {
        const newCombination = [...combination]
        if (triples.includes(score)) {
          newCombination.push(`T${score / 3}`)
        } else if (doubles.includes(score)) {
          newCombination.push(`D${score / 2}`)
        } else if (score === 25) {
          newCombination.push('25')
        } else if (score === 50) {
          newCombination.push('BULL')
        } else {
          newCombination.push(score.toString())
        }

        if (
          throws === 1 &&
          doubles.includes(score) &&
          score === remainingPoints
        ) {
          finishes.push(newCombination.join(' '))
        } else if (throws > 1) {
          generateCombinations(
            remainingPoints - score,
            throws - 1,
            newCombination,
          )
        }
      }
    }
  }

  // Generuj kombinacje dla 1, 2 i 3 rzutów
  for (let throws = 1; throws <= 3; throws++) {
    generateCombinations(points, throws)
  }

  return finishes
}
