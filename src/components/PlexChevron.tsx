export default function PlexChevron(props: React.SVGProps<SVGSVGElement>) {
  const fill = props.fill || '#000000'
  const className = props.className || 'w-4 h-4'

  return (
    <svg
      className={className}
      fill={fill}
      viewBox="0 0 24 24"
      role="img"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Plex icon</title>
      <path d="M11.643 0H4.68l7.679 12L4.68 24h6.963l7.677-12-7.677-12" />
    </svg>
  )
}
