import React from 'react'
import { Text, StyleSheet, Pressable } from 'react-native'
import { Href, Link } from 'expo-router'
interface LinkProps {
  href: string
  children: string
}

const CustomLink = ({ href, children }: LinkProps) => {
  return (
    <Link href={href as Href} asChild>
      <Pressable>
        <Text style={styles.link}>{children}</Text>
      </Pressable>
    </Link>
  )
}

const styles = StyleSheet.create({
  link: {
    fontSize: 13,
    textDecorationLine: 'underline',
    color: '#53E88B',
  },
})

export default CustomLink
