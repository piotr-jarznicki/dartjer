import React, { useState } from 'react'
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { ref, set } from 'firebase/database'
import { db } from '@/services/firebase/config'
import Button from '@/components/Button'

const SaveAchievementsButton = () => {
  const [isLoading, setIsLoading] = useState(false)

  const saveAchievements = async () => {
    setIsLoading(true)
    try {
      const achievements = {
        ach_001: {
          id: 'ach_001',
          title: 'Początkujący Legowiec',
          description: 'Wygraj łącznie 10 legów',
          requirement: {
            type: 'legs_won',
            value: 10,
          },
        },
        ach_002: {
          id: 'ach_002',
          title: 'Doświadczony Legowiec',
          description: 'Wygraj łącznie 50 legów',
          requirement: {
            type: 'legs_won',
            value: 50,
          },
        },
        ach_003: {
          id: 'ach_003',
          title: 'Legowy Ekspert',
          description: 'Wygraj łącznie 100 legów',
          requirement: {
            type: 'legs_won',
            value: 100,
          },
        },
        ach_004: {
          id: 'ach_004',
          title: 'Legowy Mistrz',
          description: 'Wygraj łącznie 150 legów',
          requirement: {
            type: 'legs_won',
            value: 150,
          },
        },
        ach_005: {
          id: 'ach_005',
          title: 'Legenda Legów',
          description: 'Wygraj łącznie 250 legów',
          requirement: {
            type: 'legs_won',
            value: 250,
          },
        },
        ach_006: {
          id: 'ach_006',
          title: 'Niepokonany w Legach',
          description: 'Wygraj łącznie 500 legów',
          requirement: {
            type: 'legs_won',
            value: 500,
          },
        },
        ach_007: {
          id: 'ach_007',
          title: 'Tysiąc Legów',
          description: 'Wygraj łącznie 1000 legów',
          requirement: {
            type: 'legs_won',
            value: 1000,
          },
        },
        ach_008: {
          id: 'ach_008',
          title: 'Legowy Półbóg',
          description: 'Wygraj łącznie 5000 legów',
          requirement: {
            type: 'legs_won',
            value: 5000,
          },
        },
        ach_009: {
          id: 'ach_009',
          title: 'Legowy Bóg',
          description: 'Wygraj łącznie 10000 legów',
          requirement: {
            type: 'legs_won',
            value: 10000,
          },
        },
        ach_010: {
          id: 'ach_010',
          title: 'Precyzyjny Rzutnik',
          description: 'Wygraj 10 legów ze średnią powyżej 30 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 10,
            average: 30,
          },
        },
        ach_011: {
          id: 'ach_011',
          title: 'Ostry Jak Brzytwa',
          description: 'Wygraj 20 legów ze średnią powyżej 35 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 20,
            average: 35,
          },
        },
        ach_012: {
          id: 'ach_012',
          title: 'Mistrz Precyzji',
          description: 'Wygraj 50 legów ze średnią powyżej 40 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 50,
            average: 40,
          },
        },
        ach_013: {
          id: 'ach_013',
          title: 'Ekspert Celności',
          description: 'Wygraj 100 legów ze średnią powyżej 45 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 100,
            average: 45,
          },
        },
        ach_014: {
          id: 'ach_014',
          title: 'Legenda Celności',
          description: 'Wygraj 250 legów ze średnią powyżej 50 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 250,
            average: 50,
          },
        },
        ach_015: {
          id: 'ach_015',
          title: 'Nieomylny Strzelec',
          description: 'Wygraj 500 legów ze średnią powyżej 55 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 500,
            average: 55,
          },
        },
        ach_016: {
          id: 'ach_016',
          title: 'Perfekcyjny Rzutnik',
          description: 'Wygraj 1000 legów ze średnią powyżej 60 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 1000,
            average: 60,
          },
        },
        ach_017: {
          id: 'ach_017',
          title: 'Boski Rzutnik',
          description: 'Wygraj 2500 legów ze średnią powyżej 70 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 2500,
            average: 70,
          },
        },
        ach_018: {
          id: 'ach_018',
          title: 'Nadludzka Precyzja',
          description: 'Wygraj 5000 legów ze średnią powyżej 80 punktów',
          requirement: {
            type: 'legs_won_with_average',
            legs: 5000,
            average: 80,
          },
        },
        ach_019: {
          id: 'ach_019',
          title: 'Checkout Debiutant',
          description: 'Wygraj 10 legów z checkoutem powyżej 40 punktów',
          requirement: {
            type: 'legs_won_with_checkout',
            legs: 10,
            checkout: 40,
          },
        },
        ach_020: {
          id: 'ach_020',
          title: 'Checkout Ekspert',
          description: 'Wygraj 25 legów z checkoutem powyżej 50 punktów',
          requirement: {
            type: 'legs_won_with_checkout',
            legs: 25,
            checkout: 50,
          },
        },
        ach_021: {
          id: 'ach_021',
          title: 'Checkout Mistrz',
          description: 'Wygraj 50 legów z checkoutem powyżej 60 punktów',
          requirement: {
            type: 'legs_won_with_checkout',
            legs: 50,
            checkout: 60,
          },
        },
        ach_022: {
          id: 'ach_022',
          title: 'Checkout Wirtuoz',
          description: 'Wygraj 100 legów z checkoutem powyżej 70 punktów',
          requirement: {
            type: 'legs_won_with_checkout',
            legs: 100,
            checkout: 70,
          },
        },
        ach_023: {
          id: 'ach_023',
          title: 'Checkout Legenda',
          description: 'Wygraj 150 legów z checkoutem powyżej 80 punktów',
          requirement: {
            type: 'legs_won_with_checkout',
            legs: 150,
            checkout: 80,
          },
        },
        ach_024: {
          id: 'ach_024',
          title: 'Checkout Fenomen',
          description: 'Wygraj 200 legów z checkoutem powyżej 90 punktów',
          requirement: {
            type: 'legs_won_with_checkout',
            legs: 200,
            checkout: 90,
          },
        },
        ach_025: {
          id: 'ach_025',
          title: 'Checkout Bóg',
          description: 'Wygraj 500 legów z checkoutem powyżej 100 punktów',
          requirement: {
            type: 'legs_won_with_checkout',
            legs: 500,
            checkout: 100,
          },
        },
        ach_026: {
          id: 'ach_026',
          title: 'Solidny Gracz',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 35 punktów',
          requirement: {
            type: 'total_average',
            value: 35,
          },
        },
        ach_027: {
          id: 'ach_027',
          title: 'Dobry Gracz',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 40 punktów',
          requirement: {
            type: 'total_average',
            value: 40,
          },
        },
        ach_028: {
          id: 'ach_028',
          title: 'Bardzo Dobry Gracz',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 45 punktów',
          requirement: {
            type: 'total_average',
            value: 45,
          },
        },
        ach_029: {
          id: 'ach_029',
          title: 'Znakomity Gracz',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 50 punktów',
          requirement: {
            type: 'total_average',
            value: 50,
          },
        },
        ach_030: {
          id: 'ach_030',
          title: 'Wybitny Gracz',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 55 punktów',
          requirement: {
            type: 'total_average',
            value: 55,
          },
        },
        ach_031: {
          id: 'ach_031',
          title: 'Ekspert Dartów',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 60 punktów',
          requirement: {
            type: 'total_average',
            value: 60,
          },
        },
        ach_032: {
          id: 'ach_032',
          title: 'Mistrz Dartów',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 65 punktów',
          requirement: {
            type: 'total_average',
            value: 65,
          },
        },
        ach_033: {
          id: 'ach_033',
          title: 'Legenda Dartów',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 70 punktów',
          requirement: {
            type: 'total_average',
            value: 70,
          },
        },
        ach_034: {
          id: 'ach_034',
          title: 'Fenomen Dartów',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 75 punktów',
          requirement: {
            type: 'total_average',
            value: 75,
          },
        },
        ach_035: {
          id: 'ach_035',
          title: 'Bóg Dartów',
          description:
            'Osiągnij całkowitą średnią ze wszystkich gier 80 punktów',
          requirement: {
            type: 'total_average',
            value: 80,
          },
        },
        ach_036: {
          id: 'ach_036',
          title: 'Ton Debiutant',
          description: 'Rzuć 100 punktów 10 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 10,
          },
        },
        ach_037: {
          id: 'ach_037',
          title: 'Ton Ekspert',
          description: 'Rzuć 100 punktów 50 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 50,
          },
        },
        ach_038: {
          id: 'ach_038',
          title: 'Ton Mistrz',
          description: 'Rzuć 100 punktów 100 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 100,
          },
        },
        ach_039: {
          id: 'ach_039',
          title: 'Ton Wirtuoz',
          description: 'Rzuć 100 punktów 200 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 200,
          },
        },
        ach_040: {
          id: 'ach_040',
          title: 'Ton Legenda',
          description: 'Rzuć 100 punktów 500 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 500,
          },
        },
        ach_041: {
          id: 'ach_041',
          title: 'Ton Fenomen',
          description: 'Rzuć 100 punktów 1000 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 1000,
          },
        },
        ach_042: {
          id: 'ach_042',
          title: 'Ton Bóg',
          description: 'Rzuć 100 punktów 2500 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 2500,
          },
        },
        ach_043: {
          id: 'ach_043',
          title: 'Ton Wszechmogący',
          description: 'Rzuć 100 punktów 10000 razy',
          requirement: {
            type: 'score_count',
            score: 100,
            count: 10000,
          },
        },
        ach_044: {
          id: 'ach_044',
          title: '140 Debiutant',
          description: 'Rzuć 140 punktów 10 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 10,
          },
        },
        ach_045: {
          id: 'ach_045',
          title: '140 Ekspert',
          description: 'Rzuć 140 punktów 50 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 50,
          },
        },
        ach_046: {
          id: 'ach_046',
          title: '140 Mistrz',
          description: 'Rzuć 140 punktów 100 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 100,
          },
        },
        ach_047: {
          id: 'ach_047',
          title: '140 Wirtuoz',
          description: 'Rzuć 140 punktów 200 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 200,
          },
        },
        ach_048: {
          id: 'ach_048',
          title: '140 Legenda',
          description: 'Rzuć 140 punktów 500 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 500,
          },
        },
        ach_049: {
          id: 'ach_049',
          title: '140 Fenomen',
          description: 'Rzuć 140 punktów 1000 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 1000,
          },
        },
        ach_050: {
          id: 'ach_050',
          title: '140 Bóg',
          description: 'Rzuć 140 punktów 2500 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 2500,
          },
        },
        ach_051: {
          id: 'ach_051',
          title: '140 Wszechmogący',
          description: 'Rzuć 140 punktów 10000 razy',
          requirement: {
            type: 'score_count',
            score: 140,
            count: 10000,
          },
        },
        ach_052: {
          id: 'ach_052',
          title: '180 Debiutant',
          description: 'Rzuć 180 punktów 10 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 10,
          },
        },
        ach_053: {
          id: 'ach_053',
          title: '180 Ekspert',
          description: 'Rzuć 180 punktów 25 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 25,
          },
        },
        ach_054: {
          id: 'ach_054',
          title: '180 Mistrz',
          description: 'Rzuć 180 punktów 75 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 75,
          },
        },
        ach_055: {
          id: 'ach_055',
          title: '180 Wirtuoz',
          description: 'Rzuć 180 punktów 100 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 100,
          },
        },
        ach_056: {
          id: 'ach_056',
          title: '180 Legenda',
          description: 'Rzuć 180 punktów 150 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 150,
          },
        },
        ach_057: {
          id: 'ach_057',
          title: '180 Fenomen',
          description: 'Rzuć 180 punktów 200 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 200,
          },
        },
        ach_058: {
          id: 'ach_058',
          title: '180 Bóg',
          description: 'Rzuć 180 punktów 500 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 500,
          },
        },
        ach_059: {
          id: 'ach_059',
          title: '180 Wszechmogący',
          description: 'Rzuć 180 punktów 1000 razy',
          requirement: {
            type: 'score_count',
            score: 180,
            count: 1000,
          },
        },
        ach_060: {
          id: 'ach_060',
          title: 'Początkujący Zwycięzca',
          description: 'Wygraj łącznie 10 meczów',
          requirement: {
            type: 'matches_won',
            value: 10,
          },
        },
        ach_061: {
          id: 'ach_061',
          title: 'Doświadczony Zwycięzca',
          description: 'Wygraj łącznie 25 meczów',
          requirement: {
            type: 'matches_won',
            value: 25,
          },
        },
        ach_062: {
          id: 'ach_062',
          title: 'Ekspert Zwycięstw',
          description: 'Wygraj łącznie 50 meczów',
          requirement: {
            type: 'matches_won',
            value: 50,
          },
        },
        ach_063: {
          id: 'ach_063',
          title: 'Mistrz Zwycięstw',
          description: 'Wygraj łącznie 75 meczów',
          requirement: {
            type: 'matches_won',
            value: 75,
          },
        },
        ach_064: {
          id: 'ach_064',
          title: 'Centurian Zwycięstw',
          description: 'Wygraj łącznie 100 meczów',
          requirement: {
            type: 'matches_won',
            value: 100,
          },
        },
        ach_065: {
          id: 'ach_065',
          title: 'Niepokonany Mistrz',
          description: 'Wygraj łącznie 150 meczów',
          requirement: {
            type: 'matches_won',
            value: 150,
          },
        },
        ach_066: {
          id: 'ach_066',
          title: 'Legenda Zwycięstw',
          description: 'Wygraj łącznie 200 meczów',
          requirement: {
            type: 'matches_won',
            value: 200,
          },
        },
        ach_067: {
          id: 'ach_067',
          title: 'Zwycięski Fenomen',
          description: 'Wygraj łącznie 500 meczów',
          requirement: {
            type: 'matches_won',
            value: 500,
          },
        },
        ach_068: {
          id: 'ach_068',
          title: 'Bóg Zwycięstw',
          description: 'Wygraj łącznie 1000 meczów',
          requirement: {
            type: 'matches_won',
            value: 1000,
          },
        },
      }

      await set(ref(db, 'achievements'), achievements)
      Alert.alert('Sukces', 'Osiągnięcia zostały pomyślnie zapisane')
    } catch (error) {
      console.error('Błąd podczas zapisywania osiągnięć: ', error)
      Alert.alert('Błąd', 'Wystąpił problem podczas zapisywania osiągnięć')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {isLoading ? (
        <ActivityIndicator size='large' color='#15BE77' />
      ) : (
        <Button text='Zapisz osiągnięcia' onPress={saveAchievements} />
      )}
    </>
  )
}

export default SaveAchievementsButton
