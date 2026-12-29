import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Menu,
  TextField,
  Typography,
  useTheme
} from '@mui/material'
import { Add } from '@mui/icons-material'
import Popover from '../../components/Popover/Popover'
import useStore from '../../store/useStore'
import { useState } from 'react'
import type { Virtual } from '../../api/ledfx.types'
import { isPresetOf, presetLabel, presetSceneName, presetTag } from '../../utils/helperNames'
import type { BlenderLayers } from './useBlender'

const PresetsComplex = ({ blender, layers }: { blender: Virtual; layers: BlenderLayers }) => {
  const theme = useTheme()
  const [name, setName] = useState('')
  const [anchorEl, setAnchorEl] = useState<any>(null)
  const [sceneToDelete, setSceneToDelete] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  const virtuals = useStore((state) => state.virtuals)
  const scenes = useStore((state) => state.scenes)
  const addScene = useStore((state) => state.addScene)
  const getScenes = useStore((state) => state.getScenes)
  const activateScene = useStore((state) => state.activateScene)
  const deleteScene = useStore((state) => state.deleteScene)

  const presets = Object.entries(scenes).filter(([, scene]) => isPresetOf(blender, scene))
  const nameExists = Object.values(scenes).some(
    (scene) =>
      scene.name.trim().toLowerCase() === presetSceneName(blender, name).trim().toLowerCase()
  )
  const canSave = name.trim().length > 0 && !nameExists

  const handleAddScene = () => {
    const held = [blender.id, ...Object.values(layers)]
    addScene(
      presetSceneName(blender, name),
      'yz:logo3',
      presetTag,
      null,
      null,
      null,
      Object.fromEntries(held.map((id) => [id, virtuals[id]?.effect]))
    ).then(() => {
      getScenes()
    })
    setName('')
  }

  return (
    <Card sx={{ padding: '16px' }} variant="outlined">
      <CardHeader
        style={{ margin: '0' }}
        title="Presets"
        subheader="complex effects utilize partial scenes for presets."
      />
      <CardContent>
        <Grid spacing={2} container>
          {presets.map(([id, scene]) => (
            <Grid key={id}>
              <Button
                onContextMenu={(e) => {
                  e.preventDefault()
                  setSceneToDelete(id)
                  setAnchorEl(e.currentTarget || e.target)
                }}
                onClick={() => {
                  activateScene(id)
                }}
              >
                {presetLabel(blender, scene)}
              </Button>
            </Grid>
          ))}
          <Grid key={'newPartialScene'}>
            <Popover
              open={open}
              onOpenChange={setOpen}
              variant="outlined"
              sxButton={{ pt: '2.25px !important', pb: '2.5px' }}
              icon={<Add />}
              content={
                <TextField
                  autoFocus
                  onKeyDown={(e: any) => {
                    if (e.key === 'Enter' && canSave) {
                      e.preventDefault()
                      handleAddScene()
                      setOpen(false)
                    }
                  }}
                  error={nameExists}
                  size="small"
                  id="presetNameInput"
                  label={nameExists ? 'Partial Scene Already Exists' : 'Add Partial Scene'}
                  style={{ marginRight: '1rem', flex: 1 }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              }
              footer={
                <div style={{ margin: '0 0 0.5rem 1rem' }}>
                  <Typography variant="body2" sx={{ color: theme.palette.text.disabled }}>
                    Save the current effect configuration as a new preset.
                  </Typography>
                </div>
              }
              confirmDisabled={!canSave}
              onConfirm={handleAddScene}
              size="medium"
            />
          </Grid>
        </Grid>
      </CardContent>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        // className={classes.bladeMenu}
        MenuListProps={{
          'aria-labelledby': 'basic-button'
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <div>
          <Popover
            type="menuItem"
            onConfirm={() =>
              sceneToDelete &&
              deleteScene(sceneToDelete).then(() => {
                getScenes()
                setAnchorEl(null)
              })
            }
            label="Delete Preset"
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'center'
            }}
            transformOrigin={{
              vertical: 'bottom',
              horizontal: 'center'
            }}
          />
        </div>
      </Menu>
    </Card>
  )
}

export default PresetsComplex
