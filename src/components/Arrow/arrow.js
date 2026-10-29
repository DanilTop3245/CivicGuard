import Svg, { G, Path, Rect } from 'react-native-svg'
import { View } from "react-native"

export default function ArrowIcon({ width = 22, height = 22, style, direction = 'right', color = 'black' }) {
    const isLeft = direction === 'left'

    return (
        <View style={[style, isLeft && { transform: [{ rotate: '180deg' }] }]}>
            <Svg viewBox="0 0 32 32" width={width} height={height}>
                <G id="Layer_2">
                    <Path d="M12,25a1,1,0,0,1-.71-.29,1,1,0,0,1,0-1.42L18.59,16l-7.3-7.29a1,1,0,1,1,1.42-1.42l8,8a1,1,0,0,1,0,1.42l-8,8A1,1,0,0,1,12,25Z" fill={color} />
                </G>
                <G id="frame">
                    <Rect height="32" width="32" fill="none" />
                </G>
            </Svg>
        </View>
    )
}