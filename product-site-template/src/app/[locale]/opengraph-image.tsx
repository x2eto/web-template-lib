import {ImageResponse} from 'next/og';
import {site} from '@/config/site';

export const alt = site.name;
export const size = {width: 1200, height: 630};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        background: '#f8f8f4',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 42,
        color: '#252820',
      }}
    >
      <div
        style={{
          width: 180,
          height: 180,
          background: '#ecd052',
          borderRadius: 42,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'rotate(-6deg)',
        }}
      >
        <svg width="114" height="114" viewBox="0 0 30 30">
          <path
            d="M4 5h10v6H10v14H4V5Zm12 0h10v20H16v-6h4v-8h-4V5Z"
            fill="#252820"
          />
        </svg>
      </div>
      <span style={{fontSize: 142, fontWeight: 700, letterSpacing: '-7px'}}>
        {site.name}
      </span>
    </div>,
    size,
  );
}
