// import { useEffect, useState } from 'react';
// import api from '../../utils/api';
// import { BarChart, DoughnutChart } from '../../components/Charts';
// export default function(){
//   const [s,setS]=useState(null); const [o,setO]=useState(null);
//   useEffect(()=>{
//     api.get('/analytics/faculty-stats').then(r=>setS(r.data));
//     api.get('/analytics/overview').then(r=>setO(r.data));
//   },[]);
//   if(!s||!o) return <div>Loading…</div>;
//   return <div>
//     <div className="topbar"><div className="title">Faculty Dashboard</div></div>
//     <div className="grid grid-4" style={{marginBottom:16}}>
//       <div className="card kpi"><div className="l">My Batches</div><div className="v">{s.batches}</div></div>
//       <div className="card kpi"><div className="l">Active Students</div><div className="v">{s.students.active||0}</div></div>
//       <div className="card kpi"><div className="l">Extended</div><div className="v">{s.students.extended||0}</div></div>
//       <div className="card kpi"><div className="l">Placed</div><div className="v">{s.placed}</div></div>
//     </div>
//     <div className="grid grid-2">
//       <div className="card"><h3>Top Scorers</h3>
//         <BarChart labels={o.topScorers.map(x=>x.name)} data={o.topScorers.map(x=>Number(x.assessment_marks))} label="Avg Marks"/></div>
//       <div className="card"><h3>Top Attenders</h3>
//         <BarChart labels={o.topAttenders.map(x=>x.name)} data={o.topAttenders.map(x=>Number(x.attendance_percentage))} label="Attendance %"/></div>
//       <div className="card"><h3>Student Status Breakdown</h3>
//         <DoughnutChart labels={['Active','In Progress','Extended']} data={[s.students.active||0,s.students.progress||0,s.students.extended||0]}/></div>
//     </div>
//   </div>;
// }
import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { BarChart, DoughnutChart } from '../../components/Charts';

export default function () {
  const [s, setS] = useState(null);
  const [o, setO] = useState(null);

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Dashboard data
    api.get('/analytics/faculty-stats')
      .then(r => setS(r.data));

    api.get('/analytics/overview')
      .then(r => setO(r.data));

    // Notifications
    api.get('/notifications')
      .then(r => {
        setNotifications(r.data);

        const unread = r.data.filter(
          n => !n.is_read
        );

        if (unread.length > 0) {
          setShowPopup(true);
        }
      })
      .catch(err => {
        console.error(
          'Notification fetch error',
          err
        );
      });

  }, []);

  // Mark notification as read
  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);

      setNotifications(prev =>
        prev.map(n =>
          n.id === id
            ? { ...n, is_read: true }
            : n
        )
      );

      const unreadLeft =
        notifications.filter(
          n =>
            !n.is_read &&
            n.id !== id
        );

      if (unreadLeft.length === 0) {
        setShowPopup(false);
      }

    } catch (err) {
      console.error(err);
    }
  };

  if (!s || !o)
    return <div>Loading...</div>;

  return (
    <div>

      {/* Notification Popup */}
      {showPopup &&
        notifications.some(n => !n.is_read) && (
          <div
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              width: '350px',
              zIndex: 9999
            }}
          >
            {notifications
              .filter(n => !n.is_read)
              .map(n => (
                <div
                  key={n.id}
                  style={{
                    background: '#fff',
                    padding: '15px',
                    marginBottom: '10px',
                    borderRadius: '10px',
                    boxShadow:
                      '0 2px 10px rgba(0,0,0,0.2)',
                    borderLeft:
                      '5px solid #4caf50'
                  }}
                >
                  <h4
                    style={{
                      margin: '0 0 8px'
                    }}
                  >
                    {n.title}
                  </h4>

                  <p
                    style={{
                      margin: 0
                    }}
                  >
                    {n.message}
                  </p>

                  <button
                    onClick={() =>
                      markAsRead(n.id)
                    }
                    style={{
                      marginTop: '10px',
                      padding:
                        '6px 12px',
                      border: 'none',
                      borderRadius:
                        '5px',
                      background:
                        '#4caf50',
                      color: '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    OK
                  </button>
                </div>
              ))}
          </div>
        )}

      <div className="topbar">
        <div className="title">
          Faculty Dashboard
        </div>
      </div>

      <div
        className="grid grid-4"
        style={{
          marginBottom: 16
        }}
      >
        <div className="card kpi">
          <div className="l">
            My Batches
          </div>
          <div className="v">
            {s.batches}
          </div>
        </div>

        <div className="card kpi">
          <div className="l">
            Active Students
          </div>
          <div className="v">
            {s.students.active || 0}
          </div>
        </div>

        <div className="card kpi">
          <div className="l">
            Extended
          </div>
          <div className="v">
            {s.students.extended || 0}
          </div>
        </div>

        <div className="card kpi">
          <div className="l">
            Placed
          </div>
          <div className="v">
            {s.placed}
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>Top Scorers</h3>

          <BarChart
            labels={o.topScorers.map(
              x => x.name
            )}
            data={o.topScorers.map(
              x =>
                Number(
                  x.assessment_marks
                )
            )}
            label="Avg Marks"
          />
        </div>

        <div className="card">
          <h3>Top Attenders</h3>

          <BarChart
            labels={o.topAttenders.map(
              x => x.name
            )}
            data={o.topAttenders.map(
              x =>
                Number(
                  x.attendance_percentage
                )
            )}
            label="Attendance %"
          />
        </div>

        <div className="card">
          <h3>
            Student Status Breakdown
          </h3>

          <DoughnutChart
            labels={[
              'Active',
              'In Progress',
              'Extended'
            ]}
            data={[
              s.students.active || 0,
              s.students.progress || 0,
              s.students.extended || 0
            ]}
          />
        </div>
      </div>
    </div>
  );
}