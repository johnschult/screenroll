import { useId } from 'react'

interface GRatingProps extends Omit<React.SVGProps<SVGSVGElement>, 'width'> {
  width?: number // Optional pixels
}

export const GRating: React.FC<GRatingProps> = ({
  width = 57.429, // Default to original
  className,
  ...props
}) => {
  const height = (width * 45.743) / 57.429 // Fixed ratio ~0.796

  return (
    <svg
      viewBox="0 0 57.429 45.743"
      width={width}
      height={height}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>G Rating</title>
      <defs>
        <clipPath id={useId()}>
          <path d="M 0,32.325 H 55.872 V 0 H 0 Z" />
        </clipPath>
      </defs>
      <g transform="matrix(1.333333 0 0 -1.333333 0 43.1)">
        <g clip-path="url(#a)">
          <path d="m 1.137,31.061 h 38.31 V 1.097 H 1.137 Z M 0,0 H 40.65 V 32.325 H 0 Z" />
          <g transform="translate(24.9191,11.987)">
            <path d="m0 0c-0.218 0.939-0.994 0.943-2.137 1.282-2.264 0.296-2.817 2.16-0.302 2.293h3.711c1.983 0.021 6.374 0.089 7.631 0.03 2.285-0.043 2.783-1.563 0.018-2.245-0.726-0.178-1.922-0.796-1.945-2.12-0.01-0.703 0-5.019 0-5.019s-1.215-2.882-13.082-2.685c-7.312 0.153-12.459 0.346-12.754 11.556-0.037 14.534 9.828 12.885 13.666 13.154 5.443-0.077 8.295-0.702 9.878-1.246 2.448-0.802 2.551-1.899 2.587-3.881 0.033-1.996-0.445-3.866-2.868-3.961-3.398-0.27-3.658 1.131-3.899 2.393-0.504 3.737-0.767 3.939-5.116 3.97-6.309 0.042-7.008-3.044-6.859-10.005 0.112-5.252 0.22-9.062 6.382-8.985 3.294-7e-3 5.154 0.214 5.154 2.433 0 0 0.171 1.994-0.065 3.036" />
          </g>
        </g>
      </g>
    </svg>
  )
}
