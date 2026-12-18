import { useMemo } from 'react'
import { Divider, Typography } from '@mui/material'
import useStore from '../../store/useStore'
import BladeSchemaForm from '../../components/SchemaForm/SchemaForm/SchemaForm'
import { filterFields } from '../../components/SchemaForm/fields'

// The melbank settings this card offers. The rest (samples, max_frequencies, ...) change
// the bands every effect is built on, and stay in the config file.
const SHOWN = ['normalization', 'pcen_time_constant']

/**
 * How the melbanks scale their bands (`melbanks.normalization`), and PCEN's time constant
 * while PCEN is chosen. Hidden on a core whose melbanks schema has no `normalization`.
 */
const MelbankCard = ({ className }: { className?: string }) => {
  const schema = useStore((state) => state?.schemas?.melbanks?.schema)
  const model = useStore((state) => state?.config?.melbanks)
  const setSystemConfig = useStore((state) => state.setSystemConfig)
  const getSystemConfig = useStore((state) => state.getSystemConfig)
  const formSchema = useMemo(
    () =>
      filterFields(
        schema,
        (id) =>
          SHOWN.includes(id) && (id !== 'pcen_time_constant' || model?.normalization === 'pcen')
      ),
    [schema, model?.normalization]
  )

  if (!formSchema?.properties?.normalization || !model) return null
  return (
    <div className={className}>
      <Divider sx={{ mt: 2, mb: 1 }} />
      <Typography variant="overline" color="text.secondary">
        Frequency bands
      </Typography>
      <BladeSchemaForm
        hideToggle
        schema={formSchema}
        model={model}
        onModelChange={(e) => {
          setSystemConfig({
            melbanks: e
          }).then(() => getSystemConfig())
        }}
      />
    </div>
  )
}

export default MelbankCard
