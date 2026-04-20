import { Linking, Text } from "react-native";

export default function Forums() {
  return (
    <Text
      style={{color: 'blue'}}
      onPress={() => Linking.openURL('https://tinyurl.com/vnkkyaj5')}
    >
      Forums SoonTM
    </Text>
  )
}
