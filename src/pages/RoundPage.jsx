import { Link, useParams } from 'react-router'
import Page from '../components/Page'
import RoundView from '../components/RoundView'

export default function RoundPage() {
  const { groupId, roundId } = useParams()

  return (
    <Page>
      <div className="app-narrow">
        <Link className="small link-secondary d-inline-block mb-3" to={`/groups/${groupId}`}>
          Back to the group
        </Link>
        <RoundView key={roundId} roundId={roundId} />
      </div>
    </Page>
  )
}
