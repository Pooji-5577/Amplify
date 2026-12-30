const PATHS = {
  lips: 'M2 12c3-4 5.500-6 7.500-6 1 0 1.700.8 2.500.8S13.500 6 14.500 6C16.500 6 19 8 22 12c-3 4-6 6-10 6S5 16 2 12Zm0 0h20',
  speak: 'M4 9v6h4l5 4V5L8 9H4Zm12.500-.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12',
  phrases: 'M4 5h16v11H9l-5 4V5Zm4 4h8M8 12h5',
  account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8c1-4 4-5.500 8-5.500s7 1.500 8 5.500',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  camera: 'M3 7h12v10H3V7Zm12 4 6-3v8l-6-3',
  cameraOff: 'M9 7h6v6m0 4H3V7h2m10 4 6-3v8l-3-1.500M3 3l18 18',
  record: 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z',
  stop: 'M7 7h10v10H7V7Z',
  check: 'm6 12.500 4 4 8-9',
}

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
