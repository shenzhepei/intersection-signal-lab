import { useTranslation } from 'react-i18next'
import type { IntersectionKind } from '../types/simulation'

interface TopologySelectorProps {
  value: IntersectionKind
  onChange: (value: IntersectionKind) => void
}

export const TopologySelector = ({ value, onChange }: TopologySelectorProps) => {
  const { t } = useTranslation()
  const options: IntersectionKind[] = ['three-way', 'four-way', 'five-way']
  return (
    <div className="topology-selector" aria-label={t('topology.label')}>
      {options.map((option) => (
        <button
          aria-pressed={value === option}
          className={value === option ? 'active' : ''}
          key={option}
          onClick={() => onChange(option)}
          type="button"
        >
          {t(`topology.${option}`)}
        </button>
      ))}
    </div>
  )
}
