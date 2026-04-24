import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp, setDoc, doc, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { faker } from '@faker-js/faker';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Database, UserPlus, Users, Calendar, FileText, Package } from 'lucide-react';

export const DatabaseSeeder = () => {
  const [loadingMsg, setLoadingMsg] = useState<string | null>(null);

  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  const generateData = async (type: string) => {
    try {
      if (type === 'patients') {
        setLoadingMsg('Generating 20 Patients...');
        for (let i = 0; i < 20; i++) {
          await addDoc(collection(db, 'patients'), {
            name: faker.person.fullName(),
            email: faker.internet.email(),
            phone: faker.phone.number({ style: 'national' }).slice(0, 50), // rule checks size <= 50
            dob: faker.date.birthdate().toISOString().split('T')[0],
            address: faker.location.streetAddress(),
            medicalHistory: 'None',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        toast.success('Generated 20 Patients');
      } 
      else if (type === 'doctors') {
        setLoadingMsg('Generating 5 Doctors...');
        for (let i = 0; i < 5; i++) {
          const uid = faker.string.uuid();
          await setDoc(doc(db, 'users', uid), {
            uid: uid,
            email: faker.internet.email(),
            name: `Dr. ${faker.person.lastName()}`,
            role: 'doctor',
            specialty: faker.helpers.arrayElement(['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'General Practice']),
          });
        }
        toast.success('Generated 5 Doctors');
      } 
      else if (type === 'appointments' || type === 'invoices') {
        setLoadingMsg(`Generating ${type === 'appointments' ? '20 Appointments' : '20 Invoices'}... (Fetching requirements)`);
        
        // Need patients
        const pSnap = await getDocs(collection(db, 'patients'));
        const patients = pSnap.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
        
        if (patients.length === 0) {
          toast.error('You need to generate patients first!');
          return;
        }

        if (type === 'appointments') {
          const dSnap = await getDocs(collection(db, 'users'));
          const doctors = dSnap.docs.filter(d => d.data().role === 'doctor').map(doc => ({ id: doc.id, ...doc.data() as any }));
          
          if (doctors.length === 0) {
            toast.error('You need to generate doctors first!');
            return;
          }

          setLoadingMsg('Saving Appointments...');
          for (let i = 0; i < 20; i++) {
            const p = faker.helpers.arrayElement(patients);
            const d = faker.helpers.arrayElement(doctors);
            
            await addDoc(collection(db, 'appointments'), {
              patientId: p.id,
              patientName: p.name,
              doctorId: d.uid,
              doctorName: d.name,
              date: faker.date.soon({ days: 14 }).toISOString().split('T')[0],
              time: `${faker.number.int({ min: 9, max: 16 }).toString().padStart(2, '0')}:00`,
              status: faker.helpers.arrayElement(['scheduled', 'scheduled', 'completed', 'cancelled']),
              notes: 'Routine checkup scheduled via seeder.',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          toast.success('Generated 20 Appointments');
        } else {
          setLoadingMsg('Saving Invoices...');
          for (let i = 0; i < 20; i++) {
            const p = faker.helpers.arrayElement(patients);
            await addDoc(collection(db, 'invoices'), {
              patientId: p.id,
              patientName: p.name,
              amount: parseFloat(faker.finance.amount({ min: 50, max: 800, dec: 2 })),
              status: faker.helpers.arrayElement(['pending', 'paid', 'paid', 'paid', 'cancelled']),
              date: faker.date.recent({ days: 30 }).toISOString().split('T')[0],
              description: 'Medical Consultation',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          toast.success('Generated 20 Invoices');
        }
      }
      else if (type === 'inventory') {
        setLoadingMsg('Generating 20 Inventory Items...');
        for (let i = 0; i < 20; i++) {
          await addDoc(collection(db, 'inventory'), {
            name: `${faker.helpers.arrayElement(['Amoxicillin', 'Paracetamol', 'Ibuprofen', 'Lisinopril', 'Aspirin', 'Metformin', 'Omeprazole', 'Simvastatin', 'Azithromycin'])} ${faker.helpers.arrayElement([100, 200, 500])}mg`,
            quantity: faker.number.int({ min: 5, max: 500 }),
            unitPrice: parseFloat(faker.finance.amount({ min: 1, max: 40, dec: 2 })),
            category: 'Medicine',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        toast.success('Generated 20 Inventory Items');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Error occurred while generating data');
    } finally {
      setLoadingMsg(null);
    }
  };

  const seedAll = async () => {
    try {
      await generateData('patients');
      await delay(1000); // brief pause
      await generateData('doctors');
      await delay(1000);
      await generateData('inventory');
      await delay(1000);
      await generateData('appointments');
      await delay(1000);
      await generateData('invoices');
      toast.success('Database seeded perfectly! 100+ items added.');
    } catch (e) {
      console.error(e);
      toast.error('Process halted due to error.');
      setLoadingMsg(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 min-h-0">
      <div className="shrink-0">
        <h1 className="font-bold text-slate-800 text-sm">Database Seeder</h1>
        <p className="text-xs text-slate-500 mt-1">Populate the system with dummy data for testing purposes.</p>
      </div>

      <div className="flex-1 overflow-y-auto grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 pr-2 pb-6 min-h-0 items-start">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-blue-600">
               <Database className="w-4 h-4" />
               <h2 className="font-bold text-[13px]">Seed All Data</h2>
            </div>
          </div>
          <div className="p-4 space-y-4">
             <p className="text-xs text-slate-500">Generates ~85 mixed records across all modules sequentially.</p>
             <Button size="sm" className="w-full bg-blue-600 text-xs font-bold uppercase tracking-wider h-8" onClick={seedAll} disabled={!!loadingMsg}>
               {loadingMsg ? loadingMsg : 'Run Full Seed (85 Records)'}
             </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-slate-700">
               <Users className="w-4 h-4" />
               <h2 className="font-bold text-[13px]">Patients</h2>
            </div>
          </div>
          <div className="p-4 space-y-4">
             <p className="text-xs text-slate-500">Adds 20 random patients.</p>
             <Button size="sm" variant="outline" className="w-full text-xs font-bold uppercase tracking-wider h-8" onClick={() => generateData('patients')} disabled={!!loadingMsg}>
               Generate Patients
             </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-slate-700">
               <UserPlus className="w-4 h-4" />
               <h2 className="font-bold text-[13px]">Doctors</h2>
            </div>
          </div>
          <div className="p-4 space-y-4">
             <p className="text-xs text-slate-500">Adds 5 simulated doctor accounts.</p>
             <Button size="sm" variant="outline" className="w-full text-xs font-bold uppercase tracking-wider h-8" onClick={() => generateData('doctors')} disabled={!!loadingMsg}>
               Generate Doctors
             </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-slate-700">
               <Calendar className="w-4 h-4" />
               <h2 className="font-bold text-[13px]">Appointments</h2>
            </div>
          </div>
          <div className="p-4 space-y-4">
             <p className="text-xs text-slate-500">Adds 20 appointments (Requires Patients & Doctors).</p>
             <Button size="sm" variant="outline" className="w-full text-xs font-bold uppercase tracking-wider h-8" onClick={() => generateData('appointments')} disabled={!!loadingMsg}>
               Generate Appointments
             </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-slate-700">
               <FileText className="w-4 h-4" />
               <h2 className="font-bold text-[13px]">Invoices</h2>
            </div>
          </div>
          <div className="p-4 space-y-4">
             <p className="text-xs text-slate-500">Adds 20 billing/invoice records (Requires Patients).</p>
             <Button size="sm" variant="outline" className="w-full text-xs font-bold uppercase tracking-wider h-8" onClick={() => generateData('invoices')} disabled={!!loadingMsg}>
               Generate Invoices
             </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-slate-700">
               <Package className="w-4 h-4" />
               <h2 className="font-bold text-[13px]">Inventory</h2>
            </div>
          </div>
          <div className="p-4 space-y-4">
             <p className="text-xs text-slate-500">Adds 20 pharmacy inventory items.</p>
             <Button size="sm" variant="outline" className="w-full text-xs font-bold uppercase tracking-wider h-8" onClick={() => generateData('inventory')} disabled={!!loadingMsg}>
               Generate Inventory
             </Button>
          </div>
        </div>

      </div>
    </div>
  );
};
