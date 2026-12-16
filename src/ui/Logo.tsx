interface LogoProps {
  size?: number;
  className?: string;
  title?: string;
}

/** Emblema da marca: aro e ramos de louro em ouro. */
export function LogoEmblem({ size = 56, className, title = "Avlys Gold Jóias" }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id="avlys-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF3C9" />
          <stop offset="0.25" stopColor="#E9C56A" />
          <stop offset="0.5" stopColor="#B8862F" />
          <stop offset="0.7" stopColor="#F6DD92" />
          <stop offset="1" stopColor="#8A6420" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="94" fill="none" stroke="url(#avlys-foil)" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="89" fill="none" stroke="url(#avlys-foil)" strokeWidth="0.6" />
      <g fill="url(#avlys-foil)">
        <polyline
          points="89.1,177.2 82.4,176.0 75.7,174.1 69.3,171.7 63.1,168.7 57.1,165.2 51.6,161.1 46.3,156.6 41.6,151.7 37.2,146.3 33.4,140.6 30.1,134.5 27.3,128.2 25.1,121.7 23.5,115.0 22.4,108.2 22.0,101.3 22.2,94.4 23.0,87.5 24.4,80.8 26.4,74.2 29.0,67.8 32.1,61.6 35.7,55.8 39.9,50.3 44.5,45.2 49.6,40.5 55.0,36.3 60.8,32.5 67.0,29.3 73.3,26.7"
          fill="none"
          stroke="url(#avlys-foil)"
          strokeWidth="0.8"
        />
        <path d="M0 0Q5.5 -3.0 11.0 0Q5.5 3.0 0 0Z" transform="translate(89.1 177.2) rotate(226)" />
        <path d="M0 0Q5.5 -3.0 11.0 0Q5.5 3.0 0 0Z" transform="translate(89.1 177.2) rotate(150)" />
        <path d="M0 0Q5.3 -2.9 10.5 0Q5.3 2.9 0 0Z" transform="translate(71.0 172.4) rotate(240)" />
        <path d="M0 0Q5.3 -2.9 10.5 0Q5.3 2.9 0 0Z" transform="translate(71.0 172.4) rotate(164)" />
        <path d="M0 0Q5.0 -2.8 10.1 0Q5.0 2.8 0 0Z" transform="translate(54.6 163.4) rotate(254)" />
        <path d="M0 0Q5.0 -2.8 10.1 0Q5.0 2.8 0 0Z" transform="translate(54.6 163.4) rotate(178)" />
        <path d="M0 0Q4.8 -2.7 9.6 0Q4.8 2.7 0 0Z" transform="translate(40.7 150.7) rotate(267)" />
        <path d="M0 0Q4.8 -2.7 9.6 0Q4.8 2.7 0 0Z" transform="translate(40.7 150.7) rotate(191)" />
        <path d="M0 0Q4.6 -2.6 9.2 0Q4.6 2.6 0 0Z" transform="translate(30.3 135.1) rotate(281)" />
        <path d="M0 0Q4.6 -2.6 9.2 0Q4.6 2.6 0 0Z" transform="translate(30.3 135.1) rotate(205)" />
        <path d="M0 0Q4.4 -2.5 8.7 0Q4.4 2.5 0 0Z" transform="translate(24.0 117.4) rotate(295)" />
        <path d="M0 0Q4.4 -2.5 8.7 0Q4.4 2.5 0 0Z" transform="translate(24.0 117.4) rotate(219)" />
        <path d="M0 0Q4.1 -2.3 8.3 0Q4.1 2.3 0 0Z" transform="translate(22.0 98.8) rotate(309)" />
        <path d="M0 0Q4.1 -2.3 8.3 0Q4.1 2.3 0 0Z" transform="translate(22.0 98.8) rotate(233)" />
        <path d="M0 0Q3.9 -2.2 7.8 0Q3.9 2.2 0 0Z" transform="translate(24.6 80.2) rotate(323)" />
        <path d="M0 0Q3.9 -2.2 7.8 0Q3.9 2.2 0 0Z" transform="translate(24.6 80.2) rotate(247)" />
        <path d="M0 0Q3.7 -2.1 7.4 0Q3.7 2.1 0 0Z" transform="translate(31.5 62.7) rotate(337)" />
        <path d="M0 0Q3.7 -2.1 7.4 0Q3.7 2.1 0 0Z" transform="translate(31.5 62.7) rotate(261)" />
        <path d="M0 0Q3.5 -2.0 6.9 0Q3.5 2.0 0 0Z" transform="translate(42.4 47.4) rotate(350)" />
        <path d="M0 0Q3.5 -2.0 6.9 0Q3.5 2.0 0 0Z" transform="translate(42.4 47.4) rotate(274)" />
        <path d="M0 0Q3.2 -1.9 6.5 0Q3.2 1.9 0 0Z" transform="translate(56.6 35.2) rotate(364)" />
        <path d="M0 0Q3.2 -1.9 6.5 0Q3.2 1.9 0 0Z" transform="translate(56.6 35.2) rotate(288)" />
        <path d="M0 0Q3.0 -1.8 6.0 0Q3.0 1.8 0 0Z" transform="translate(73.3 26.7) rotate(378)" />
        <path d="M0 0Q3.0 -1.8 6.0 0Q3.0 1.8 0 0Z" transform="translate(73.3 26.7) rotate(302)" />
        <polyline
          points="110.9,177.2 117.6,176.0 124.3,174.1 130.7,171.7 136.9,168.7 142.9,165.2 148.4,161.1 153.7,156.6 158.4,151.7 162.8,146.3 166.6,140.6 169.9,134.5 172.7,128.2 174.9,121.7 176.5,115.0 177.6,108.2 178.0,101.3 177.8,94.4 177.0,87.5 175.6,80.8 173.6,74.2 171.0,67.8 167.9,61.6 164.3,55.8 160.1,50.3 155.5,45.2 150.4,40.5 145.0,36.3 139.2,32.5 133.0,29.3 126.7,26.7"
          fill="none"
          stroke="url(#avlys-foil)"
          strokeWidth="0.8"
        />
        <path d="M0 0Q5.5 -3.0 11.0 0Q5.5 3.0 0 0Z" transform="translate(110.9 177.2) rotate(30)" />
        <path d="M0 0Q5.5 -3.0 11.0 0Q5.5 3.0 0 0Z" transform="translate(110.9 177.2) rotate(-46)" />
        <path d="M0 0Q5.3 -2.9 10.5 0Q5.3 2.9 0 0Z" transform="translate(129.0 172.4) rotate(16)" />
        <path d="M0 0Q5.3 -2.9 10.5 0Q5.3 2.9 0 0Z" transform="translate(129.0 172.4) rotate(-60)" />
        <path d="M0 0Q5.0 -2.8 10.1 0Q5.0 2.8 0 0Z" transform="translate(145.4 163.4) rotate(2)" />
        <path d="M0 0Q5.0 -2.8 10.1 0Q5.0 2.8 0 0Z" transform="translate(145.4 163.4) rotate(-74)" />
        <path d="M0 0Q4.8 -2.7 9.6 0Q4.8 2.7 0 0Z" transform="translate(159.3 150.7) rotate(-11)" />
        <path d="M0 0Q4.8 -2.7 9.6 0Q4.8 2.7 0 0Z" transform="translate(159.3 150.7) rotate(-87)" />
        <path d="M0 0Q4.6 -2.6 9.2 0Q4.6 2.6 0 0Z" transform="translate(169.7 135.1) rotate(-25)" />
        <path d="M0 0Q4.6 -2.6 9.2 0Q4.6 2.6 0 0Z" transform="translate(169.7 135.1) rotate(-101)" />
        <path d="M0 0Q4.4 -2.5 8.7 0Q4.4 2.5 0 0Z" transform="translate(176.0 117.4) rotate(-39)" />
        <path d="M0 0Q4.4 -2.5 8.7 0Q4.4 2.5 0 0Z" transform="translate(176.0 117.4) rotate(-115)" />
        <path d="M0 0Q4.1 -2.3 8.3 0Q4.1 2.3 0 0Z" transform="translate(178.0 98.8) rotate(-53)" />
        <path d="M0 0Q4.1 -2.3 8.3 0Q4.1 2.3 0 0Z" transform="translate(178.0 98.8) rotate(-129)" />
        <path d="M0 0Q3.9 -2.2 7.8 0Q3.9 2.2 0 0Z" transform="translate(175.4 80.2) rotate(-67)" />
        <path d="M0 0Q3.9 -2.2 7.8 0Q3.9 2.2 0 0Z" transform="translate(175.4 80.2) rotate(-143)" />
        <path d="M0 0Q3.7 -2.1 7.4 0Q3.7 2.1 0 0Z" transform="translate(168.5 62.7) rotate(-81)" />
        <path d="M0 0Q3.7 -2.1 7.4 0Q3.7 2.1 0 0Z" transform="translate(168.5 62.7) rotate(-157)" />
        <path d="M0 0Q3.5 -2.0 6.9 0Q3.5 2.0 0 0Z" transform="translate(157.6 47.4) rotate(-94)" />
        <path d="M0 0Q3.5 -2.0 6.9 0Q3.5 2.0 0 0Z" transform="translate(157.6 47.4) rotate(-170)" />
        <path d="M0 0Q3.2 -1.9 6.5 0Q3.2 1.9 0 0Z" transform="translate(143.4 35.2) rotate(-108)" />
        <path d="M0 0Q3.2 -1.9 6.5 0Q3.2 1.9 0 0Z" transform="translate(143.4 35.2) rotate(-184)" />
        <path d="M0 0Q3.0 -1.8 6.0 0Q3.0 1.8 0 0Z" transform="translate(126.7 26.7) rotate(-122)" />
        <path d="M0 0Q3.0 -1.8 6.0 0Q3.0 1.8 0 0Z" transform="translate(126.7 26.7) rotate(-198)" />
        <path d="M100 22L102.2 28.8 109 31 102.2 33.2 100 40 97.8 33.2 91 31 97.8 28.8Z" />
      </g>
      <text
        x="100"
        y="112"
        textAnchor="middle"
        fontFamily="Cinzel, serif"
        fontWeight="600"
        fontSize="34"
        fill="url(#avlys-foil)"
        letterSpacing="2"
      >
        AG
      </text>
    </svg>
  );
}
