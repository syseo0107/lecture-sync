import HostView from './components/HostView.jsx'
import StudentView from './components/StudentView.jsx'

// ?role=host 가 있으면 강사용, 없으면 수강생용 화면.
export default function App() {
  const role = new URLSearchParams(window.location.search).get('role')
  return role === 'host' ? <HostView /> : <StudentView />
}
