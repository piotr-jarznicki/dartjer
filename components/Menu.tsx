import React from 'react'
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Text,
} from 'react-native'
import { Link, useSegments, usePathname, Href } from 'expo-router'
import ProfileIcon from '@/assets/icons/profile-icon.svg'
import HomeIcon from '@/assets/icons/home-icon.svg'
import GamesIcon from '@/assets/icons/games.svg'
import StatsIcon from '@/assets/icons/stats.svg'
import GamesList from '@/assets/icons/games-list.svg'

import { SvgProps } from 'react-native-svg'
interface MenuLinkProps {
  href: string
  Icon: React.FC<SvgProps>
  text?: string
  isActive: boolean
}

const Menu = () => {
  const segments = useSegments()
  const pathname = usePathname()

  if (
    // @ts-ignore
    (segments.includes('(main)') && segments.includes('(game)')) ||
    // @ts-ignore
    segments[1] === '[gamePreviewId]'
  ) {
    return null
  }

  const isActive = (path: string) => pathname === path

  return (
    <View style={styles.container}>
      <MenuLink
        href='/home'
        Icon={HomeIcon}
        text='Home'
        isActive={isActive('/home')}
      />
      <MenuLink
        href='/profile'
        Icon={ProfileIcon}
        text='Profil'
        isActive={isActive('/profile')}
      />
      <MenuLink
        href='/games'
        Icon={GamesList}
        text='Lista gier'
        isActive={isActive('/games')}
      />
      <MenuLink
        href='(game)'
        text='Gry'
        Icon={GamesIcon}
        isActive={isActive('(game)')}
      />
      <MenuLink
        href='/statistics'
        Icon={StatsIcon}
        text='Statystyki'
        isActive={isActive('/statistics')}
      />
    </View>
  )
}

const MenuLink = ({ href, Icon, text, isActive }: MenuLinkProps) => (
  <Link
    style={[styles.item, isActive && styles.activeItem]}
    href={href as Href}
    asChild
  >
    <TouchableOpacity>
      <Icon width={24} height={24} fill={isActive ? '#FFFFFF' : '#A0A0A0'} />
      {isActive && text && <Text style={styles.activeMenuText}>{text}</Text>}
    </TouchableOpacity>
  </Link>
)

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#252525',
    height: 74,
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 20,
    left: 10,
    right: 10,
    borderRadius: 15,
    paddingHorizontal: 20,
  },
  item: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    flexDirection: 'row',
    gap: 10,
    borderRadius: 10,
  },
  activeItem: {
    backgroundColor: 'rgba(83, 232, 139, 0.2)',
  },
  activeMenuText: {
    fontFamily: 'BentonSansMedium',
    color: '#FFFFFF',
    fontSize: 13,
  },
})

export default Menu
