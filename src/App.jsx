import { useId, useMemo, useState } from 'react'
import './App.css'

const SYSTEM_FONT_STACKS = [
  {
    label: 'System UI',
    value: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  { label: 'Sans Serif', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Serif', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Monospace', value: '"SFMono-Regular", Consolas, "Liberation Mono", monospace' },
  { label: 'UI Serif', value: 'ui-serif, Georgia, Cambria, "Times New Roman", serif' },
  { label: 'UI Sans', value: 'ui-sans-serif, system-ui, sans-serif' },
  { label: 'UI Mono', value: 'ui-monospace, "SFMono-Regular", Consolas, monospace' },
  { label: 'UI Rounded', value: 'ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif' },
  { label: 'Editorial', value: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, serif' },
  { label: 'Humanist', value: 'Aptos, Candara, "Segoe UI", sans-serif' },
]

const SAMPLE_TEXTS = {
  headline: 'Type is a quiet machine for tone, rhythm, and hierarchy.',
  paragraph:
    'Readable typography depends on proportion. Weight, measure, leading, and spacing all change how quickly a reader understands a page.',
  glyphs: 'Aa Bb Cc Dd Ee Ff Gg 0123456789\n! ? & @ # % / ( ) [ ] { }',
  interface: 'Dashboard\nPrimary action\nStatus: Ready\n12 files selected',
}

const STYLE_OPTIONS = ['normal', 'italic', 'oblique']
const ALIGNMENTS = ['left', 'center', 'right', 'justify']

function clamp(value, min, max) {
  const number = Number(value)
  if (Number.isNaN(number)) return min
  return Math.min(max, Math.max(min, number))
}

function quoteFamilyName(name) {
  return `"${name.replaceAll('"', '')}"`
}

function RangeControl({ label, value, min, max, step = 1, unit = '', onChange }) {
  const id = useId()

  return (
    <label className="range-control" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(clamp(event.target.value, min, max))}
      />
      <span className="value-field">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(clamp(event.target.value, min, max))}
        />
        {unit && <span>{unit}</span>}
      </span>
    </label>
  )
}

function App() {
  const [fontChoice, setFontChoice] = useState(SYSTEM_FONT_STACKS[0].value)
  const [customFamily, setCustomFamily] = useState('"Aptos", system-ui, sans-serif')
  const [uploadedFonts, setUploadedFonts] = useState([])
  const [loadedLocalFonts, setLoadedLocalFonts] = useState([])
  const [availableLocalFonts, setAvailableLocalFonts] = useState([])
  const [localFontSearch, setLocalFontSearch] = useState('')
  const [localFontStatus, setLocalFontStatus] = useState('Installed font scan has not run')
  const [isScanningFonts, setIsScanningFonts] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('No local font loaded')
  const [sampleKey, setSampleKey] = useState('headline')
  const [previewText, setPreviewText] = useState(SAMPLE_TEXTS.headline)
  const [fontSize, setFontSize] = useState(64)
  const [fontWeight, setFontWeight] = useState(500)
  const [styleMode, setStyleMode] = useState('normal')
  const [slant, setSlant] = useState(12)
  const [tracking, setTracking] = useState(0)
  const [wordSpacing, setWordSpacing] = useState(0)
  const [lineHeight, setLineHeight] = useState(1.08)
  const [alignment, setAlignment] = useState('left')
  const [measure, setMeasure] = useState(18)
  const [textColor, setTextColor] = useState('#161616')
  const [backgroundColor, setBackgroundColor] = useState('#f5f0e4')
  const [variationSettings, setVariationSettings] = useState('')
  const [copied, setCopied] = useState(false)
  const canScanLocalFonts = typeof window !== 'undefined' && 'queryLocalFonts' in window
  const canLoadLocalFont = typeof window !== 'undefined' && 'FontFace' in window
  const canCopy = typeof navigator !== 'undefined' && 'clipboard' in navigator

  const fontOptions = useMemo(
    () => [
      ...loadedLocalFonts.map((font) => ({ ...font, group: 'Installed' })),
      ...uploadedFonts.map((font) => ({ ...font, group: 'Uploaded' })),
      ...SYSTEM_FONT_STACKS.map((font) => ({ ...font, group: 'System' })),
    ],
    [loadedLocalFonts, uploadedFonts],
  )

  const filteredLocalFonts = useMemo(() => {
    const query = localFontSearch.trim().toLowerCase()
    const matches = query
      ? availableLocalFonts.filter((font) =>
          [font.family, font.fullName, font.postscriptName, font.style]
            .join(' ')
            .toLowerCase()
            .includes(query),
        )
      : availableLocalFonts

    return matches.slice(0, 60)
  }, [availableLocalFonts, localFontSearch])

  const localFontResultCount = useMemo(() => {
    const query = localFontSearch.trim().toLowerCase()
    if (!query) return availableLocalFonts.length

    return availableLocalFonts.filter((font) =>
      [font.family, font.fullName, font.postscriptName, font.style]
        .join(' ')
        .toLowerCase()
        .includes(query),
    ).length
  }, [availableLocalFonts, localFontSearch])

  const selectedLocalFontIds = useMemo(
    () => new Set(loadedLocalFonts.map((font) => font.sourceId)),
    [loadedLocalFonts],
  )
  const localFontStatusText = canScanLocalFonts
    ? localFontStatus
    : 'Installed font scan is not supported in this browser'
  const localFontScanLabel = isScanningFonts
    ? 'Scanning...'
    : availableLocalFonts.length > 0
      ? 'Rescan installed fonts'
      : 'Scan installed fonts'
  const localFontResultSummary =
    localFontResultCount > filteredLocalFonts.length
      ? `Showing ${filteredLocalFonts.length} of ${localFontResultCount}`
      : `${localFontResultCount} found`

  const activeFontFamily =
    fontChoice === 'custom' ? customFamily.trim() || 'system-ui, sans-serif' : fontChoice
  const fontStyle = styleMode === 'oblique' ? `oblique ${slant}deg` : styleMode
  const fontVariationSettings = variationSettings.trim() || 'normal'

  const previewStyle = {
    color: textColor,
    backgroundColor,
    fontFamily: activeFontFamily,
    fontSize: `${fontSize}px`,
    fontWeight,
    fontStyle,
    letterSpacing: `${tracking}px`,
    wordSpacing: `${wordSpacing}px`,
    lineHeight,
    textAlign: alignment,
    maxWidth: `${measure}ch`,
    fontVariationSettings,
  }

  const cssOutput = useMemo(
    () => `.font-sample {
  color: ${textColor};
  background: ${backgroundColor};
  font-family: ${activeFontFamily};
  font-size: ${fontSize}px;
  font-weight: ${fontWeight};
  font-style: ${fontStyle};
  letter-spacing: ${tracking}px;
  word-spacing: ${wordSpacing}px;
  line-height: ${lineHeight};
  text-align: ${alignment};
  max-width: ${measure}ch;
  font-variation-settings: ${fontVariationSettings};
}`,
    [
      activeFontFamily,
      alignment,
      backgroundColor,
      fontSize,
      fontStyle,
      fontVariationSettings,
      fontWeight,
      lineHeight,
      measure,
      textColor,
      tracking,
      wordSpacing,
    ],
  )

  function selectSample(key) {
    setSampleKey(key)
    setPreviewText(SAMPLE_TEXTS[key])
  }

  async function handleFontUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!('FontFace' in window)) {
      setUploadStatus('FontFace API is not available in this browser')
      event.target.value = ''
      return
    }

    try {
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, ' ').trim()
      const label = baseName || 'Uploaded font'
      const familyName = `Font Lab ${label} ${Date.now()}`
      const face = new FontFace(familyName, await file.arrayBuffer())

      await face.load()
      document.fonts.add(face)

      const value = quoteFamilyName(familyName)
      setUploadedFonts((current) => [{ label, value }, ...current])
      setFontChoice(value)
      setUploadStatus(`${label} loaded`)
    } catch {
      setUploadStatus('Could not load that font file')
    } finally {
      event.target.value = ''
    }
  }

  async function scanLocalFonts() {
    if (!canScanLocalFonts) {
      setLocalFontStatus('Installed font scan is not supported in this browser')
      return
    }

    setIsScanningFonts(true)
    setLocalFontStatus('Waiting for browser permission')

    try {
      const fonts = await window.queryLocalFonts()
      const normalizedFonts = fonts
        .map((font, index) => ({
          id: `${font.postscriptName || font.fullName || font.family}-${index}`,
          family: font.family || 'Unknown family',
          fullName: font.fullName || font.family || 'Unknown font',
          postscriptName: font.postscriptName || '',
          style: font.style || 'Regular',
          fontData: font,
        }))
        .sort((first, second) =>
          `${first.family} ${first.fullName} ${first.style}`.localeCompare(
            `${second.family} ${second.fullName} ${second.style}`,
          ),
        )

      setAvailableLocalFonts(normalizedFonts)
      setLocalFontSearch('')
      setLocalFontStatus(`${normalizedFonts.length} installed fonts available`)
    } catch (error) {
      if (error?.name === 'NotAllowedError') {
        setLocalFontStatus('Permission denied for installed font scanning')
      } else if (error?.name === 'SecurityError') {
        setLocalFontStatus('Installed font scanning requires a secure page')
      } else {
        setLocalFontStatus('Could not scan installed fonts')
      }
    } finally {
      setIsScanningFonts(false)
    }
  }

  async function selectLocalFont(font) {
    if (!canLoadLocalFont) {
      const fallbackValue = `${quoteFamilyName(font.family)}, system-ui, sans-serif`
      setFontChoice(fallbackValue)
      setLocalFontStatus(`${font.fullName} selected by family name`)
      return
    }

    try {
      const blob = await font.fontData.blob()
      const familyName = `Font Lab Local ${font.id}`
      const face = new FontFace(familyName, await blob.arrayBuffer())

      await face.load()
      document.fonts.add(face)

      const value = quoteFamilyName(familyName)
      setLoadedLocalFonts((current) => [
        {
          label: font.fullName,
          value,
          sourceId: font.id,
        },
        ...current.filter((item) => item.sourceId !== font.id),
      ])
      setFontChoice(value)
      setLocalFontStatus(`${font.fullName} loaded for this session`)
    } catch {
      const fallbackValue = `${quoteFamilyName(font.family)}, system-ui, sans-serif`
      setFontChoice(fallbackValue)
      setLocalFontStatus(`${font.fullName} selected by family name`)
    }
  }

  async function copyCss() {
    if (!canCopy) return
    await navigator.clipboard.writeText(cssOutput)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <main className="lab-shell">
      <aside className="control-rail" aria-label="Typography controls">
        <header className="brand-block">
          <p className="eyebrow">Browser type bench</p>
          <h1>Font Lab</h1>
        </header>

        <section className="panel">
          <h2>Font</h2>
          <label className="field" htmlFor="font-choice">
            <span>Family</span>
            <select
              id="font-choice"
              value={fontChoice}
              onChange={(event) => setFontChoice(event.target.value)}
            >
              {fontOptions.map((font) => (
                <option key={`${font.group}-${font.value}`} value={font.value}>
                  {font.group}: {font.label}
                </option>
              ))}
              <option value="custom">Custom stack</option>
            </select>
          </label>

          {fontChoice === 'custom' && (
            <label className="field" htmlFor="custom-family">
              <span>Custom family</span>
              <input
                id="custom-family"
                type="text"
                value={customFamily}
                onChange={(event) => setCustomFamily(event.target.value)}
              />
            </label>
          )}

          <label className="file-drop" htmlFor="font-upload">
            <span>Upload local font</span>
            <input
              id="font-upload"
              type="file"
              accept=".woff,.woff2,.ttf,.otf,font/woff,font/woff2"
              onChange={handleFontUpload}
            />
          </label>
          <p className="status-line">{uploadStatus}</p>

          <div className="scan-panel">
            <button
              type="button"
              disabled={!canScanLocalFonts || isScanningFonts}
              title={
                canScanLocalFonts
                  ? 'Browser permission is required'
                  : 'Use Chrome or Edge on desktop for installed font scanning'
              }
              onClick={scanLocalFonts}
            >
              {localFontScanLabel}
            </button>
            <p className={canScanLocalFonts ? 'status-line' : 'status-line muted'} role="status">
              {localFontStatusText}
            </p>

            {availableLocalFonts.length > 0 && (
              <>
                <label className="field" htmlFor="local-font-search">
                  <span>Search installed</span>
                  <input
                    id="local-font-search"
                    type="search"
                    value={localFontSearch}
                    onChange={(event) => setLocalFontSearch(event.target.value)}
                  />
                </label>
                <div className="font-results" aria-label="Installed font results">
                  <p className="result-count">{localFontResultSummary}</p>
                  {filteredLocalFonts.map((font) => (
                    <button
                      key={font.id}
                      type="button"
                      className="font-result"
                      onClick={() => selectLocalFont(font)}
                      style={{ fontFamily: `${quoteFamilyName(font.family)}, system-ui, sans-serif` }}
                    >
                      <span>
                        <strong>{font.family}</strong>
                        <small>{font.fullName}</small>
                      </span>
                      <em>{selectedLocalFontIds.has(font.id) ? 'Loaded' : font.style}</em>
                    </button>
                  ))}
                  {filteredLocalFonts.length === 0 && (
                    <p className="status-line">No installed fonts match this search</p>
                  )}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="panel">
          <h2>Text</h2>
          <div className="sample-tabs" role="group" aria-label="Sample text">
            {Object.keys(SAMPLE_TEXTS).map((key) => (
              <button
                key={key}
                type="button"
                className={sampleKey === key ? 'active' : ''}
                onClick={() => selectSample(key)}
              >
                {key}
              </button>
            ))}
          </div>
          <label className="field" htmlFor="preview-text">
            <span>Content</span>
            <textarea
              id="preview-text"
              rows="5"
              value={previewText}
              onChange={(event) => setPreviewText(event.target.value)}
            />
          </label>
        </section>

        <section className="panel">
          <h2>Type</h2>
          <RangeControl label="Size" min={12} max={160} value={fontSize} onChange={setFontSize} unit="px" />
          <RangeControl
            label="Weight"
            min={100}
            max={900}
            step={25}
            value={fontWeight}
            onChange={setFontWeight}
          />
          <label className="field" htmlFor="font-style">
            <span>Style</span>
            <select
              id="font-style"
              value={styleMode}
              onChange={(event) => setStyleMode(event.target.value)}
            >
              {STYLE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <RangeControl label="Slant" min={-20} max={20} value={slant} onChange={setSlant} unit="deg" />
          <RangeControl
            label="Track"
            min={-6}
            max={16}
            step={0.1}
            value={tracking}
            onChange={setTracking}
            unit="px"
          />
          <RangeControl
            label="Words"
            min={-8}
            max={24}
            step={0.1}
            value={wordSpacing}
            onChange={setWordSpacing}
            unit="px"
          />
          <RangeControl
            label="Lead"
            min={0.75}
            max={2.4}
            step={0.01}
            value={lineHeight}
            onChange={setLineHeight}
          />
          <RangeControl label="Measure" min={10} max={80} value={measure} onChange={setMeasure} unit="ch" />
          <label className="field" htmlFor="variation-settings">
            <span>Variation</span>
            <input
              id="variation-settings"
              type="text"
              placeholder='"wdth" 100, "opsz" 16'
              value={variationSettings}
              onChange={(event) => setVariationSettings(event.target.value)}
            />
          </label>
        </section>

        <section className="panel">
          <h2>Layout</h2>
          <div className="alignment-grid" role="group" aria-label="Text alignment">
            {ALIGNMENTS.map((option) => (
              <button
                key={option}
                type="button"
                className={alignment === option ? 'active' : ''}
                onClick={() => setAlignment(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="color-grid">
            <label className="color-field" htmlFor="text-color">
              <span>Text</span>
              <input
                id="text-color"
                type="color"
                value={textColor}
                onChange={(event) => setTextColor(event.target.value)}
              />
            </label>
            <label className="color-field" htmlFor="background-color">
              <span>Paper</span>
              <input
                id="background-color"
                type="color"
                value={backgroundColor}
                onChange={(event) => setBackgroundColor(event.target.value)}
              />
            </label>
          </div>
        </section>
      </aside>

      <section className="preview-stage" aria-label="Live font preview">
        <div className="ruler" aria-hidden="true">
          <span>0</span>
          <span>10</span>
          <span>20</span>
          <span>30</span>
          <span>40</span>
          <span>50</span>
          <span>60</span>
        </div>
        <article className="preview-sheet">
          <div className="preview-text" style={previewStyle}>
            {previewText}
          </div>
        </article>
      </section>

      <aside className="output-panel" aria-label="Generated CSS">
        <div className="output-header">
          <h2>CSS</h2>
          <button type="button" onClick={copyCss}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre>{cssOutput}</pre>
      </aside>
    </main>
  )
}

export default App
