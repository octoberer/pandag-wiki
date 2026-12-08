import { useState } from 'react'

type Tutorial = {
  id: string
  name: string
  tags: string[]
  steps: string[]
  videoTitle: string
  videoUrl: string
}

const tutorials: Tutorial[] = [
  {
    id: 'battery-compartment',
    name: 'Battery Compartment',
    tags: ['Battery', 'Power supply', 'Electricity', 'Charging'],
    steps: [
      'After turning off the machine, open the hood, place the battery into the battery compartment with the power cord end facing towards the rear of the vehicle.',
      'Insert the power connector in the correct direction, ensure the latch is securely in place and you hear a "click" sound. The wiring harness must not be pinched.',
      'Check according to the four-item checklist: battery fixation, connector latch, wiring harness routing, and battery compartment cover closure. If any item is not in place, it needs to be redone.',
      'Start the car and park it in front of the charging station. Confirm that the car display shows that charging is in progress.',
    ],
    videoTitle: 'Product unboxing tutorial',
    videoUrl: 'https://www.youtube.com',
  },
  {
    id: 'charging-pile',
    name: 'Charging Pile',
    tags: ['Charging', 'Power supply', 'Station'],
    steps: [
      'Park the machine in front of the charging pile and line up the charging contacts.',
      'Confirm the pile indicator is on, then leave the machine docked.',
      'Check the display and confirm that charging has started. If it has not, realign the machine and try again.',
    ],
    videoTitle: 'Charging pile tutorial',
    videoUrl: 'https://www.youtube.com',
  },
  {
    id: 'remote-control',
    name: 'Remote Control',
    tags: ['Remote', 'Pairing', 'Control'],
    steps: [
      'Install the batteries and turn on the remote control.',
      'Hold the pairing button until the machine confirms the connection.',
      'Test forward, reverse, and stop before using the machine in the field.',
    ],
    videoTitle: 'Remote control tutorial',
    videoUrl: 'https://www.youtube.com',
  },
  {
    id: 'sim-card-slot',
    name: 'SIM Card Slot',
    tags: ['SIM', 'Network', 'Connectivity'],
    steps: [
      'Power off the machine and open the SIM card slot cover.',
      'Insert the card in the marked direction until it clicks into place.',
      'Close the cover and confirm that the network icon appears on the display.',
    ],
    videoTitle: 'SIM card tutorial',
    videoUrl: 'https://www.youtube.com',
  },
  {
    id: 'cutterhead',
    name: 'Cutterhead',
    tags: ['Cutterhead', 'Blade', 'Maintenance'],
    steps: [
      'Turn off the machine and wait until the cutterhead has stopped completely.',
      'Check the blades for damage and clear any wrapped debris.',
      'Close the cutterhead guard and confirm it is latched before starting again.',
    ],
    videoTitle: 'Cutterhead tutorial',
    videoUrl: 'https://www.youtube.com',
  },
  {
    id: 'driving-wheel',
    name: 'Driving Wheel',
    tags: ['Wheel', 'Drive', 'Chassis'],
    steps: [
      'Check the tires for cuts, low pressure, or lodged stones.',
      'Confirm the wheel nuts are tight and the wheel turns freely.',
      'Drive a short distance and listen for grinding or slipping.',
    ],
    videoTitle: 'Driving wheel tutorial',
    videoUrl: 'https://www.youtube.com',
  },
  {
    id: 'sensor',
    name: 'Sensor',
    tags: ['Sensor', 'Detection', 'Calibration'],
    steps: [
      'Wipe dust and grass off the sensor window.',
      'Confirm the sensor cable is seated and is not pinched.',
      'Run a detection check and verify that the display reports a normal status.',
    ],
    videoTitle: 'Sensor tutorial',
    videoUrl: 'https://www.youtube.com',
  },
  {
    id: 'chassis-and-shield',
    name: 'Chassis and Shield',
    tags: ['Chassis', 'Shield', 'Protection'],
    steps: [
      'Inspect the chassis and shields for cracks or loose fasteners.',
      'Clear packed debris from under the shields.',
      'Refit any loose cover and confirm it sits flush.',
    ],
    videoTitle: 'Chassis and shield tutorial',
    videoUrl: 'https://www.youtube.com',
  },
]

const shell =
  'rounded-xl border border-white/10 sm:rounded-3xl sm:border-[rgba(255,255,255,0.29)]'

const panel = `${shell} bg-[linear-gradient(180deg,rgba(70,42,188,0.1)_-15.09%,rgba(22,22,22,0.39)_58.57%,#161616_99.83%)] sm:bg-[linear-gradient(180deg,rgba(70,42,188,0.17)_-15.09%,rgba(22,22,22,0.39)_58.57%,#161616_99.83%)]`

const contentBg =
  'bg-[linear-gradient(180deg,rgba(70,42,188,0.17)_-15.09%,rgba(22,22,22,0.39)_58.57%,#161616_99.83%)]'

function Tutorials() {
  const [keyword, setKeyword] = useState('')
  const [activeId, setActiveId] = useState(tutorials[0].id)
  const query = keyword.trim().toLowerCase()
  const visible = query
    ? tutorials.filter((item) => `${item.name} ${item.tags.join(' ')}`.toLowerCase().includes(query))
    : tutorials
  const active = visible.find((item) => item.id === activeId) ?? visible[0]

  return (
    <main className="container pt-6 pb-10 sm:pt-10 sm:pb-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
        <aside
          className={`${panel} overflow-hidden sm:w-[340px] sm:shrink-0 sm:shadow-[0_0_40px_rgba(107,72,255,0.16)]`}
        >
          <label className="mx-4 mt-4 flex h-10 items-center gap-2 rounded-full border border-white/25 px-3 sm:mx-4 sm:mt-5">
            <img src="/faqs/search.svg" alt="" className="size-4 shrink-0" />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              maxLength={64}
              placeholder="Search for component keywords"
              className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/45"
            />
          </label>
          {visible.length === 0 ? (
            <p className="px-5 py-6 text-sm text-white/55">No matching components.</p>
          ) : (
            <ul className="mt-3 pb-3">
              {visible.map((item) => {
                const selected = item.id === active?.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={selected ? 'true' : undefined}
                      onClick={() => setActiveId(item.id)}
                      className={`w-full cursor-pointer border-l-[3px] px-5 py-3 text-left text-sm sm:py-3.5 sm:text-[15px] ${selected
                        ? 'border-[#6B48FF] bg-[#6B48FF]/14 font-medium text-white'
                        : 'border-transparent text-white hover:bg-white/5'
                        }`}
                    >
                      {item.name}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>

        <section className={`${contentBg} min-w-0 flex-1 rounded-xl border border-[rgba(255,255,255,0.29)] px-5 py-6 sm:rounded-3xl sm:px-8 sm:py-8`}>
          {active ? (
            <>
              <h1 className="text-xl font-semibold text-white sm:text-2xl">{active.name}</h1>
              {/* <p className="mt-2 text-xs text-white/55 sm:text-sm">{active.tags.join(' | ')}</p> */}
              <ol className="mt-6">
                {active.steps.map((step, index) => (
                  <li
                    key={step}
                    className="border-b border-white/20 py-4 text-sm leading-6 text-white sm:py-5 sm:text-[15px] sm:leading-7"
                  >
                    {index + 1}.{step}
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex flex-col items-center">
                <div className="flex h-[168px] w-full max-w-[320px] items-center justify-center rounded-xl bg-[#3A3A3A] px-6 text-center text-sm text-white/80">
                  {active.videoTitle}
                </div>
                <a
                  href={active.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 text-sm text-[#6B48FF]"
                >
                  {active.videoTitle}.youtube.com
                </a>
              </div>
            </>
          ) : (
            <p className="text-sm text-white/55">No matching components.</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default Tutorials
