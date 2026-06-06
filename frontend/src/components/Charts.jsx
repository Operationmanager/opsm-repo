import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import {
  Chart, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Title
} from 'chart.js';
Chart.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Title);
const COLORS = ['#1e6fdb','#ff8a1f','#e6b800','#16a34a','#dc2626','#7c3aed','#0ea5e9'];
export function BarChart({labels,data,label}){
  return<Bar data={{labels,datasets:[{label,data,backgroundColor:'#1e6fdb',borderRadius:6}]}}
    options={{responsive:true,plugins:{legend:{display:!!label}}}}/>;
}
export function LineChart({labels,data,label}){
  return<Line data={{labels,datasets:[{label,data,borderColor:'#ff8a1f',backgroundColor:'rgba(255,138,31,.2)',tension:.3,fill:true}]}} options={{responsive:true}}/>;
}
export function PieChart({labels,data}){
  return<Pie data={{labels,datasets:[{data,backgroundColor:COLORS}]}} options={{responsive:true}}/>;
}
export function DoughnutChart({labels,data}){
  return<Doughnut data={{labels,datasets:[{data,backgroundColor:COLORS}]}} options={{responsive:true}}/>;
}
