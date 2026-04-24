import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, getCountFromServer, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Users, Calendar, Activity, DollarSign } from 'lucide-react';

export const Dashboard = () => {
  const [stats, setStats] = useState({
    patients: 0,
    appointmentsToday: 0,
    doctors: 0,
    revenue: 0
  });
  
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);
  const [inventoryAlerts, setInventoryAlerts] = useState<any[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Stats
        const patientsSnap = await getCountFromServer(collection(db, 'patients'));
        const todayStr = new Date().toISOString().split('T')[0];
        const apptQuery = query(collection(db, 'appointments'), where("date", "==", todayStr));
        const apptSnap = await getCountFromServer(apptQuery);
        const doctorsSnap = await getCountFromServer(query(collection(db, 'users'), where("role", "==", "doctor")));
        // Monthly Revenue (Fetch recent invoices for this month, filter in memory to avoid composite index)
        const monthStartStr = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
        const invQuery = query(collection(db, 'invoices'), where("date", ">=", monthStartStr));
        const invSnap = await getDocs(invQuery);
        let currentRevenue = 0;
        invSnap.forEach(doc => {
          const data = doc.data();
          if (data.status === 'paid') {
            currentRevenue += data.amount || 0;
          }
        });

        setStats({
          patients: patientsSnap.data().count,
          appointmentsToday: apptSnap.data().count,
          doctors: doctorsSnap.data().count || 0,
          revenue: currentRevenue
        });

        // Upcoming Appointments
        const upApptsQuery = query(collection(db, 'appointments'), where("status", "in", ["scheduled", "completed"]), limit(5));
        const upApptsSnap = await getDocs(upApptsQuery);
        setUpcomingAppointments(upApptsSnap.docs.map(d => ({id: d.id, ...d.data()})));
        
        // Inventory Alerts
        const invAlertsQuery = query(collection(db, 'inventory'), where("quantity", "<", 20), limit(3));
        const invAlertsSnap = await getDocs(invAlertsQuery);
        setInventoryAlerts(invAlertsSnap.docs.map(d => ({id: d.id, ...d.data()})));

        // Recent Invoices
        const recentInvQuery = query(collection(db, 'invoices'), orderBy('createdAt', 'desc'), limit(3));
        const recentInvSnap = await getDocs(recentInvQuery);
        setRecentInvoices(recentInvSnap.docs.map(d => ({id: d.id, ...d.data()})));

      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStatusBadgeClass = (status: string) => {
    switch(status) {
      case 'scheduled': return 'bg-slate-100 text-slate-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'no-show': return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 min-h-0">
      {/* STATS BAR */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold mb-1 uppercase tracking-wider">Appointments Today</p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-slate-900">{loading ? '--' : stats.appointmentsToday}</span>
            <span className="text-xs text-green-600 font-medium">+12% vs last week</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold mb-1 uppercase tracking-wider">Monthly Revenue</p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-slate-900 font-mono">{loading ? '--' : `$${stats.revenue.toFixed(0)}`}</span>
            <span className="text-xs text-red-600 font-medium">8 overdue</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold mb-1 uppercase tracking-wider">Active Staff</p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-slate-900">{loading ? '--' : stats.doctors}</span>
            <span className="text-xs text-orange-600 font-medium">Available</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold mb-1 uppercase tracking-wider">Total Patients</p>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold text-slate-900">{loading ? '--' : stats.patients}</span>
            <span className="text-xs text-blue-600 font-medium">+4 New today</span>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: TWO PANELS */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 pb-6">
        {/* APPOINTMENTS TABLE (High Density) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col min-h-0 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <h2 className="font-bold text-slate-800">Upcoming Consultations</h2>
            <button className="text-xs bg-slate-100 px-3 py-1 rounded text-slate-600 font-semibold">View Full Schedule</button>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] text-slate-500 uppercase sticky top-0">
                <tr>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Doctor Assigned</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500 text-xs">Loading appointments...</td></tr>
                ) : upcomingAppointments.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500 text-xs">No upcoming appointments.</td></tr>
                ) : (
                  upcomingAppointments.map((appt, i) => (
                    <tr key={appt.id || i}>
                      <td className="px-4 py-3 font-medium">{appt.date} {appt.time}</td>
                      <td className="px-4 py-3 font-semibold">{appt.patientName}</td>
                      <td className="px-4 py-3">{appt.doctorName}</td>
                      <td className="px-4 py-3 text-slate-600 truncate max-w-[150px]">{appt.notes || 'General Checkup'}</td>
                      <td className="px-4 py-3">
                        <span className={`${getStatusBadgeClass(appt.status)} px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide`}>
                          {appt.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SIDE PANEL: INVENTORY & BILLING */}
        <div className="lg:col-span-4 space-y-6 overflow-y-auto pr-1">
          {/* Medicine Inventory Quick View */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h2 className="font-bold text-slate-800 text-sm mb-4">Inventory Alerts</h2>
            <div className="space-y-3 flex-1">
              {inventoryAlerts.length === 0 && !loading ? (
                <p className="text-xs text-slate-500 text-center py-2">Stock levels are normal.</p>
              ) : (
                inventoryAlerts.map((item, i) => (
                  <div key={item.id || i} className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold">{item.name}</p>
                      <p className="text-[10px] text-slate-500">Cat: {item.category || '-'}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded ${item.quantity <= 10 ? 'text-red-600 bg-red-50' : 'text-orange-600 bg-orange-50'}`}>
                      {item.quantity} left
                    </span>
                  </div>
                ))
              )}
              <div className="h-px bg-slate-100 my-2"></div>
              <button className="w-full py-2 bg-slate-900 text-white rounded text-[11px] font-bold uppercase tracking-wider">Update Inventory</button>
            </div>
          </div>

          {/* Billing Summary */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 text-sm">Recent Billing</h2>
              <span className="text-xs text-blue-600 font-bold cursor-pointer underline">Invoicing</span>
            </div>
            <div className="space-y-3">
              {recentInvoices.length === 0 && !loading ? (
                <p className="text-xs text-slate-500 text-center py-2">No recent invoices.</p>
              ) : (
                recentInvoices.map((inv, i) => (
                  <div key={inv.id || i} className="flex items-center justify-between">
                    <p className="text-[11px] font-medium truncate max-w-[180px]">
                      {inv.id.substring(0, 8)} — {inv.patientName}
                    </p>
                    <span className={`text-[11px] font-mono font-bold ${inv.status === 'pending' ? 'text-orange-600' : inv.status === 'cancelled' ? 'text-red-500' : ''}`}>
                      ${Number(inv.amount).toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
