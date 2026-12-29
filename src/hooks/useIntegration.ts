import useStore from '../store/useStore'
import { integrationOfType } from '../utils/integrations'

const useIntegration = (type: 'spotify' | 'qlc') =>
  useStore((state) => integrationOfType(type, state.integrations))

export default useIntegration
