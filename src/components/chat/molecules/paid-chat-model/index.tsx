import React from 'react'
import { View, Text } from 'react-native'
import MobileIcon from 'assets/svgs/mobile.svg'

type PaidChatModelProps = {
  icon?: React.ReactNode
  title?: string
  bullets?: string[]
  style?: string
  titleStyle?: string
  textStyle?: string
}

export function PaidChatModel({
  icon,
  title = "You've booked a paid audio call",
  bullets = [
    "You'll be charged $5 for every minute of the call.",
    'Billing starts as soon as the call begins.'
  ],
  style = '',
  titleStyle = '',
  textStyle = ''
}: PaidChatModelProps) {
  return (
    <View className={`bg-white/5 rounded-2xl border border-white/5 py-5 px-4 w-[250px] items-center ${style}`}>

      <View className="mb-3">
        {icon ?? <MobileIcon width={24} height={24} />}
      </View>

      <Text className={`text-white text-lg font-semibold text-center mb-5 ${titleStyle}`}>
        {title}
      </Text>

      <View className="w-full">
        {bullets.map((b, i) => (
          <View key={i} className="flex-row items-start mb-3 px-1.5">
            <Text className={`text-white/90 mr-2 text-[20px] leading-[20px] ${textStyle}`}>•</Text>
            <Text className={`flex-1 text-white/90 text-sm leading-4 ${textStyle}`}>{b}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}
