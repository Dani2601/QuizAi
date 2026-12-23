import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export function StudyArt() {
  return (
    <Svg width="100%" height={154} viewBox="0 0 360 154" accessible={false}>
      <Defs>
        <RadialGradient id="light" cx="50%" cy="48%" rx="55%" ry="60%">
          <Stop stopColor="#FFF7CC" />
          <Stop offset="1" stopColor="#FFF7CC" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="leaf" x1="0" y1="1" x2="1" y2="0">
          <Stop stopColor="#248355" />
          <Stop offset="1" stopColor="#A1D679" />
        </LinearGradient>
        <LinearGradient id="paper" x1="0" y1="0" x2="1" y2="0">
          <Stop stopColor="#FFF4D3" />
          <Stop offset={0.55} stopColor="#FFFEF7" />
          <Stop offset="1" stopColor="#E9DDBB" />
        </LinearGradient>
      </Defs>
      <Rect width="360" height="154" fill="url(#light)" />
      <Ellipse
        cx="180"
        cy="131"
        rx="119"
        ry="7"
        fill="#386947"
        opacity={0.12}
      />
      <Path
        d="M65 127L98 76H262L295 127Q298 133 289 133H193Q180 143 167 133H71Q62 133 65 127"
        fill="#124932"
      />
      {[false, true].map((flip) => (
        <G
          key={String(flip)}
          transform={flip ? "translate(360 0) scale(-1 1)" : undefined}
        >
          <Path d="M73 126L102 75L180 86V134Q170 126 151 126Z" fill="#EDCE8F" />
          <Path
            d="M77 122L104 75Q142 67 180 86V131Q162 118 77 122"
            fill="#FFF5DE"
          />
          <Path
            d="M84 117L107 74Q148 63 180 86V129Q155 109 84 117"
            fill="#E0D2B3"
          />
          <Path
            d="M88 112L110 69Q151 59 180 84V128Q150 104 88 112"
            fill="url(#paper)"
          />
          <Path
            d="M110 83Q142 76 165 88M105 93Q140 85 163 97M101 102Q135 95 151 102"
            stroke="#D9CBA7"
            strokeWidth={2.5}
            opacity={0.64}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ))}
      <Path
        d="M180 98Q179 57 214 35M184 71Q177 54 159 49"
        stroke="#28764D"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M190 57Q191 16 242 12Q230 56 190 57" fill="url(#leaf)" />
      <Path d="M190 57Q205 40 234 20Q213 45 190 57" fill="#2D8152" />
      <Path d="M179 63Q148 64 137 32Q175 29 179 63" fill="url(#leaf)" />
      <Path d="M179 63Q163 53 145 37Q170 49 179 63" fill="#2D8152" />
      {[
        [106, 44, 1],
        [161, 17, 0.72],
        [254, 53, 0.93],
        [286, 74, 0.58],
        [72, 71, 0.52],
      ].map(([x, y, k]) => (
        <Path
          key={x}
          transform={`translate(${x} ${y}) scale(${k})`}
          d="M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12"
          fill="#FFB31C"
          stroke="white"
        />
      ))}
    </Svg>
  );
}
