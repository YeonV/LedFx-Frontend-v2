import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import {
  Badge,
  ListItemIcon,
  MenuItem,
  Slide,
  IconButton,
  ToggleButtonGroup,
  ToggleButton,
  Tooltip,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'
import { GridOn, Settings, Visibility, VisibilityOff } from '@mui/icons-material'
import { TransitionProps } from '@mui/material/transitions'
import { getOverlapping } from '../../../utils/helpers'
import useStore from '../../../store/useStore'

import AddSegmentDialog from '../../../components/Dialogs/_AddSegmentDialog'
import Segment from './Segment'

import useEditVirtualsStyles from './EditVirtuals.styles'
import BladeIcon from '../../../components/Icons/BladeIcon/BladeIcon'
import Tour2dVirtual from '../../../components/Tours/Tour2dVirtual'
import AddExistingSegmentDialog from '../../../components/Dialogs/AddExistingSegmentDialog'
// import { useMatrixEditorContext } from './EditMatrix/MatrixEditorContext'
import EditMatrix, { type EditMatrixRef } from './EditMatrix/M'
import isElectron from 'is-electron'

const UnsavedChangesDialog = ({
  open,
  onSave,
  onDiscard,
  onCancel
}: {
  open: boolean
  onSave: () => void
  onDiscard: () => void
  onCancel: () => void
}) => (
  <Dialog open={open} onClose={onCancel}>
    <DialogTitle>Unsaved Changes</DialogTitle>
    <DialogContent>
      <DialogContentText>
        You have unsaved changes. Are you sure you want to leave?
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onCancel}>Stay</Button>
      <Button onClick={onDiscard}>Discard Changes</Button>
      <Button onClick={onSave} variant="contained" autoFocus>
        Save Changes
      </Button>
    </DialogActions>
  </Dialog>
)

const Transition = React.forwardRef<unknown, TransitionProps>(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...(props as any)} />
})

type Props = {
  _?: never
  children?: any
  className?: string | undefined
  onClick?: any
}

const MuiMenuItem = React.forwardRef<HTMLLIElement, Props>((props, ref) => {
  const { children } = props
  return (
    <MenuItem ref={ref} {...props}>
      {children}
    </MenuItem>
  )
})

export default function EditVirtuals({
  virtId,
  icon = <Settings />,
  startIcon,
  label = '',
  type,
  className,
  color = 'inherit',
  variant = 'contained',
  onClick = () => {},
  innerKey,
  sx
}: any) {
  const currentVirtual = useStore((state) => state.currentVirtual)
  const setCurrentVirtual = useStore((state) => state.setCurrentVirtual)
  const calibrationMode = useStore((state) => state.calibrationMode)
  const classes = useEditVirtualsStyles()
  const showSnackbar = useStore((state) => state.ui.showSnackbar)
  const getDevices = useStore((state) => state.getDevices)
  const devices = useStore((state) => state.devices)
  const virtuals = useStore((state) => state.virtuals)
  const setDialogOpenEditVirtual = useStore((state) => state.setDialogOpenEditVirtual)
  const activeSegment = useStore((state) => state.activeSegment)
  const highlightSegment = useStore((state) => state.highlightSegment)
  const isExternalEditorOpen = useStore((state) => state.isExternalEditorOpen)
  const platform = useStore((state) => state.platform)

  const isDirty = useStore((state) => state.virtualEditorIsDirty)
  const setVirtualEditorIsDirty = useStore((state) => state.setVirtualEditorIsDirty)

  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [nextAction, setNextAction] = useState<(() => void) | null>(null)

  const virtual = useMemo(
    () => virtuals[currentVirtual || virtId],
    [virtuals, currentVirtual, virtId]
  )
  const [matrix, setMatrix] = useState(virtual?.config?.complex_segments || false)
  const [open, setOpen] = React.useState(!!currentVirtual || false)
  const [calib, setCalib] = React.useState(true)

  const matrixEditorRef = useRef<EditMatrixRef>(null)

  const closeAndReset = useCallback(() => {
    setOpen(false)
    setDialogOpenEditVirtual(false)
    setCurrentVirtual(null)
    onClick()
  }, [setDialogOpenEditVirtual, setCurrentVirtual, onClick])

  const handleSaveAndExit = useCallback(() => {
    console.log('saveVirtual', virtual.id)
    if (matrixEditorRef.current) {
      matrixEditorRef.current.saveMatrix()
    }
    setVirtualEditorIsDirty(false)
    setShowUnsavedDialog(false)
    if (nextAction) {
      nextAction()
    } else {
      closeAndReset()
    }
  }, [virtual?.id, nextAction, closeAndReset, setVirtualEditorIsDirty])

  const handleDiscardAndExit = useCallback(() => {
    setVirtualEditorIsDirty(false)
    setShowUnsavedDialog(false)
    if (nextAction) {
      nextAction()
    } else {
      closeAndReset()
    }
  }, [nextAction, closeAndReset, setVirtualEditorIsDirty])

  const handleCancelExit = useCallback(() => {
    setShowUnsavedDialog(false)
    setNextAction(null)
  }, [])

  const handleClickOpen = useCallback(() => {
    setOpen(true)
  }, [])

  const handleClose = useCallback(() => {
    if (isDirty) {
      setNextAction(() => closeAndReset)
      setShowUnsavedDialog(true)
      return
    }
    const output = getOverlapping(virtual?.segments)
    const overlap = Object.keys(output).find((k) => output[k].overlap)
    if (overlap) {
      showSnackbar(
        'warning',
        `Overlapping in ${devices[overlap]?.config.name} detected! Please Check your config`
      )
    } else {
      closeAndReset()
    }
  }, [isDirty, virtual?.segments, devices, showSnackbar, closeAndReset])

  useEffect(() => {
    getDevices()
  }, [getDevices])

  useEffect(() => {
    if (currentVirtual && type === 'hidden') {
      setOpen(true)
    }
  }, [currentVirtual, type])

  useEffect(() => {
    if (virtual?.id && open) calibrationMode(virtual?.id, 'on')
    return () => {
      if (virtual?.id && open) calibrationMode(virtual?.id, 'off')
    }
  }, [virtual?.id, open, calibrationMode])

  useEffect(() => {
    if (matrix) {
      setCalib(false)
    }
  }, [matrix])

  useEffect(() => {
    if (isExternalEditorOpen && !matrix) {
      setMatrix(true)
    }
  }, [isExternalEditorOpen, matrix])

  const handleMenuItemClick = useCallback(
    (e: any) => {
      e.preventDefault()
      handleClickOpen()
    },
    [handleClickOpen]
  )

  const handleToggleMatrix = useCallback(() => {
    if (isDirty) {
      setNextAction(() => () => setMatrix(!matrix))
      setShowUnsavedDialog(true)
    } else {
      setMatrix(!matrix)
    }
  }, [isDirty, matrix])

  const handleToggleCalibration = useCallback(() => {
    calibrationMode(virtual.id, calib ? 'off' : 'on')
    if (!calib && virtual.segments[activeSegment])
      highlightSegment(
        virtual.id,
        virtual.segments[activeSegment][0],
        virtual.segments[activeSegment][1],
        virtual.segments[activeSegment][2],
        virtual.segments[activeSegment][3]
      )
    setCalib(!calib)
  }, [calibrationMode, virtual?.id, virtual?.segments, calib, activeSegment, highlightSegment])

  const backButtonStyle = useMemo(() => ({ marginRight: '1rem', paddingRight: '1rem' }), [])

  const toggleButtonGroupStyle = useMemo(() => ({ marginRight: '1rem' }), [])

  // Automatically switch to matrix editor for complex_segments virtuals
  useEffect(() => {
    if (open && virtual?.config?.complex_segments) {
      setMatrix(true)
    } else if (open && !virtual?.config?.complex_segments) {
      setMatrix(false)
    }
  }, [virtual, open])

  // Determine whether to show matrix editor - always use matrix for complex_segments
  const showMatrix = virtual?.config?.complex_segments || matrix

  return virtual && virtual.config ? (
    <>
      {type === 'menuItem' ? (
        <MuiMenuItem key={innerKey} className={className} onClick={handleMenuItemClick}>
          <ListItemIcon>{icon}</ListItemIcon>
          {label}
        </MuiMenuItem>
      ) : type === 'hidden' ? null : (
        <Button
          variant={variant}
          startIcon={startIcon}
          color={color}
          onClick={handleClickOpen}
          size="small"
          className={className}
          sx={sx}
        >
          {label}
          {!startIcon && icon}
        </Button>
      )}
      <Dialog
        fullScreen
        open={open}
        onClose={handleClose}
        TransitionComponent={Transition}
        PaperProps={{
          sx: {
            paddingTop:
              isElectron() && platform !== 'darwin' ? '32px' : 'var(--android-status-bar, 0px)'
          }
        }}
      >
        <AppBar enableColorOnDark color="secondary" className={classes.appBar}>
          <Toolbar>
            <Button
              autoFocus
              color="primary"
              variant="contained"
              startIcon={<NavigateBeforeIcon />}
              onClick={handleClose}
              style={backButtonStyle}
              disabled={isExternalEditorOpen}
            >
              Back
              {isDirty && (
                <Badge
                  color="error"
                  badgeContent=" "
                  variant="dot"
                  sx={{ marginLeft: 1, marginTop: -2 }}
                >
                  {' '}
                </Badge>
              )}
            </Button>
            {(virtual.config.rows || 1) > 1 && (
              <ToggleButtonGroup
                value={matrix}
                disabled={isExternalEditorOpen || virtual.config.complex_segments}
                style={toggleButtonGroupStyle}
                size="small"
                exclusive
                onChange={handleToggleMatrix}
                aria-label="mode"
              >
                <ToggleButton value={false}>
                  <BladeIcon name="mdi:led-strip" />
                </ToggleButton>
                <ToggleButton value>
                  <GridOn />
                </ToggleButton>
              </ToggleButtonGroup>
            )}
            <Typography variant="h6" className={classes.title}>
              {virtual.config.name}{' '}
            </Typography>
            {(virtual.config.rows || 1) > 1 && <Tour2dVirtual />}
            {!matrix && (
              <Tooltip title="Preview Effect">
                <IconButton onClick={handleToggleCalibration}>
                  {calib ? <Visibility /> : <VisibilityOff />}
                </IconButton>
              </Tooltip>
            )}
          </Toolbar>
        </AppBar>
        {showMatrix ? (
          <EditMatrix virtual={virtual} ref={matrixEditorRef} />
        ) : (
          <>
            <div className={classes.segmentTitle}>
              <Typography variant="caption">Segments-Settings</Typography>
            </div>
            {virtual.segments?.length > 0 &&
              virtual.segments.map((s: any, i: number) => (
                <Segment
                  s={s}
                  i={i}
                  key={`${virtual.id}-segment-${s[0]}-${i}`}
                  virtual={virtual}
                  segments={virtual.segments}
                  calib={calib}
                />
              ))}
            <div className={classes.segmentButtonWrapper}>
              <AddSegmentDialog virtual={virtual} />
              <AddExistingSegmentDialog virtual={virtual} />
            </div>
          </>
        )}
      </Dialog>
      <UnsavedChangesDialog
        open={showUnsavedDialog}
        onSave={handleSaveAndExit}
        onDiscard={handleDiscardAndExit}
        onCancel={handleCancelExit}
        // isExternalOpen={false} // This is now always false
      />
    </>
  ) : null
}
