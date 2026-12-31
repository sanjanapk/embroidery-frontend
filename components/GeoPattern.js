const PALETTE = {
  navy: '#3f5870',
  slate: '#7a93a8',
  blue: '#8fb7da',
  paleGreen: '#cfe6cf',
  green: '#9cc2a0',
};

// 4x4 grid, one shape descriptor per cell. Kept as a fixed array (rather than
// randomised) so server- and client-rendered markup always match.
const CELLS = [
  { shape: 'quarter', corner: 'tl', color: PALETTE.slate, bg: '#eef2f6' },
  { shape: 'half', dir: 't', color: PALETTE.slate, bg: '#eef2f6' },
  { shape: 'flat', color: PALETTE.paleGreen },
  { shape: 'quarter', corner: 'tr', color: PALETTE.navy, bg: '#eef2f6' },

  { shape: 'triangle', color: PALETTE.green, bg: '#eef2f6' },
  { shape: 'circle', color: PALETTE.blue, bg: '#f4f7fa' },
  { shape: 'half', dir: 'b', color: PALETTE.navy, bg: '#eef2f6' },
  { shape: 'circle', color: PALETTE.paleGreen, bg: '#f4f7fa' },

  { shape: 'half', dir: 'r', color: PALETTE.blue, bg: '#f4f7fa' },
  { shape: 'quarter', corner: 'tr', color: PALETTE.navy, bg: '#eef2f6' },
  { shape: 'half', dir: 'l', color: PALETTE.blue, bg: '#f4f7fa' },
  { shape: 'triangle', color: PALETTE.slate, bg: '#eef2f6' },

  { shape: 'quarter', corner: 'bl', color: PALETTE.slate, bg: '#eef2f6' },
  { shape: 'triangle', color: PALETTE.green, bg: '#f4f7fa' },
  { shape: 'circle', color: PALETTE.navy, bg: '#eef2f6' },
  { shape: 'quarter', corner: 'br', color: PALETTE.blue, bg: '#f4f7fa' },
];

const cornerRadius = {
  tl: { borderTopLeftRadius: '100%' },
  tr: { borderTopRightRadius: '100%' },
  bl: { borderBottomLeftRadius: '100%' },
  br: { borderBottomRightRadius: '100%' },
};

function Shape({ cell }) {
  const { shape, color, dir, corner } = cell;

  if (shape === 'circle') {
    return <div className="h-full w-full rounded-full" style={{ background: color }} />;
  }
  if (shape === 'quarter') {
    return <div className="h-full w-full" style={{ background: color, ...cornerRadius[corner] }} />;
  }
  if (shape === 'half') {
    const radiusStyle =
      dir === 't'
        ? { borderTopLeftRadius: '100%', borderTopRightRadius: '100%' }
        : dir === 'b'
        ? { borderBottomLeftRadius: '100%', borderBottomRightRadius: '100%' }
        : dir === 'l'
        ? { borderTopLeftRadius: '100%', borderBottomLeftRadius: '100%' }
        : { borderTopRightRadius: '100%', borderBottomRightRadius: '100%' };
    return <div className="h-full w-full" style={{ background: color, ...radiusStyle }} />;
  }
  if (shape === 'triangle') {
    return (
      <div
        className="h-full w-full"
        style={{ background: color, clipPath: 'polygon(50% 8%, 92% 92%, 8% 92%)' }}
      />
    );
  }
  return <div className="h-full w-full" style={{ background: color }} />;
}

export default function GeoPattern({ className = '' }) {
  return (
    <div className={`grid grid-cols-4 grid-rows-4 overflow-hidden rounded-2xl ${className}`}>
      {CELLS.map((cell, i) => (
        <div key={i} className="aspect-square p-3" style={{ background: cell.bg || '#eef2f6' }}>
          <Shape cell={cell} />
        </div>
      ))}
    </div>
  );
}
