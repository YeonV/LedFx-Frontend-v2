import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { styled } from '@mui/material/styles'
import { DeleteForever, Edit } from '@mui/icons-material'
import { useEffect } from 'react'
import { IconButton, Stack, Switch } from '@mui/material'
import useStore from '../../../store/useStore'
import Popover from '../../Popover/Popover'
import useIntegration from '../../../hooks/useIntegration'

const PREFIX = 'QLCTriggerTable'

const classes = {
  root: `${PREFIX}-root`
}

const Root = styled('div')(({ theme }: any) => ({
  [`& .${classes.root}`]: {
    '&.MuiDataGrid-root .MuiDataGrid-footerContainer .MuiTablePagination-root': {
      color: theme.palette.text.secondary
    },
    '&.MuiDataGrid-root .MuiButtonBase-root.MuiIconButton-root': {
      color: theme.palette.text.secondary
    }
  }
}))

export default function QLCTriggerTable() {
  const qlc = useIntegration('qlc')
  const getIntegrations = useStore((state) => state.getIntegrations)
  const getQLCWidgets = useStore((state) => state.getQLCWidgets)
  const scenes = useStore((state) => state.scenes)
  const getScenes = useStore((state) => state.getScenes)
  const qlcInfo = useStore((state) => state.qlc.qlcWidgets)
  const QLCTriggersList = useStore((state) => state.qlc.qlcTriggersList)
  const deleteQLCTrigger = useStore((state) => state.deleteQLCTrigger)
  const addToQLCTriggerList = useStore((state) => state.addToQLCTriggerList)
  const toggleQLCTrigger = useStore((state) => state.toggleQLCTrigger)

  useEffect(() => {
    getQLCWidgets()
    getScenes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Here we get the current triggers from list and set to global state
  useEffect(() => {
    const triggersNew: any = []
    let id = 1
    if (qlc?.data) {
      const temp = qlc.data
      Object.keys(temp).map((key) => {
        const temp1 = temp[key]
        const [triggerType, eventFilter, enabled, current_data] = temp1
        const triggerName =
          triggerType === 'scene_activated'
            ? (scenes[eventFilter.scene_id]?.name ?? 'Deleted scene')
            : eventFilter.effect_name
        const arr_values: any = []
        // Hmmm want new line per widget but couldnt figure it out.
        const qlc_string = Object.entries(current_data)
          .map(([id, value]) => {
            arr_values.push(value)
            const widget = qlcInfo?.qlc_widgets?.find((widg: any) => widg[0] === id)
            return widget ? `ID: ${id}, Type: ${widget[1]}, Name: ${widget[2]}` : `ID: ${id}`
          })
          .join('')

        const csv_values = JSON.stringify(arr_values)

        if (temp1.constructor === Array) {
          triggersNew.push({
            id,
            triggerType,
            triggerName,
            eventFilter,
            enabled,
            trigger: `${triggerType}: ${triggerName}`,
            qlc_string,
            qlc_value: csv_values
          })
          id += 1
        }
        return triggersNew
      })
      addToQLCTriggerList(triggersNew, 'create')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qlc, qlcInfo, scenes])

  const deleteTriggerHandler = (paramsTemp: any) => {
    deleteQLCTrigger({
      data: {
        event_filter: paramsTemp?.row?.eventFilter,
        event_type: paramsTemp?.row?.triggerType
      }
    }).then(() => getIntegrations())
  }
  const columns: GridColDef[] = [
    {
      field: 'id',
      headerName: 'ID',
      width: 60,
      align: 'center',
      headerAlign: 'center'
    },
    {
      field: 'trigger',
      headerName: 'Trigger Event Type & Name (If This)',
      width: 350,
      headerAlign: 'center',
      align: 'center'
    },

    {
      field: 'qlc_string',
      headerName: 'QLC+ Widget (Do This)',
      width: 500,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'qlc_value',
      headerName: 'QLC+ Value',
      width: 150,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 180,
      headerAlign: 'center',
      align: 'center',
      renderCell: (params: any) => (
        <Stack direction="row" alignItems="center" spacing={0}>
          <Switch
            checked={params.row.enabled}
            color="primary"
            aria-label="Enable/Disable Trigger"
            onChange={() => {
              toggleQLCTrigger({
                event_filter: params?.row?.eventFilter,
                event_type: params?.row?.triggerType
              }).then(() => getIntegrations())
            }}
          />
          <IconButton
            aria-label="Edit"
            color="inherit"
            disabled
            onClick={() => console.error('coming soon...')}
          >
            <Edit fontSize="inherit" />
          </IconButton>
          <Popover
            variant="text"
            color="inherit"
            icon={<DeleteForever />}
            style={{ minWidth: 40 }}
            onConfirm={() => {
              deleteTriggerHandler(params)
            }}
          />
        </Stack>
      )
    }
  ]

  const rows = QLCTriggersList || [{ id: 1 }]

  return (
    <Root
      style={{
        display: 'flex',
        width: '100%'
      }}
    >
      <DataGrid
        className={classes.root}
        autoHeight
        disableRowSelectionOnClick
        sx={{
          boxShadow: 2,
          color: '#fff',
          border: 1,
          borderColor: '#666'
        }}
        columns={columns}
        rows={rows}
      />
    </Root>
  )
}
