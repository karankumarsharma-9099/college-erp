import React from 'react';
import { ErpProvider, useErp } from './context/ErpContext';
import { LoginScreen } from './components/LoginScreen';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { GeneralInfoPage } from './pages/GeneralInfoPage';
import { AcademicsPage, TimetablePage } from './pages/AcademicsTimetablePages';
import { AttendancePage } from './pages/AttendancePage';
import { FeesPaymentsPage } from './pages/FeesPaymentsPage';
import { ExaminationsPage, ResultsPage } from './pages/ExamsResultsPage';
import { AdmissionsPage, FacultyDeptsPage, IamAuditPage, StudentsParentsPage } from './pages/AdminPeoplePages';
import { DataSetupPage } from './pages/DataSetupPage';
import { CommunicationPage } from './pages/CommunicationPage';
import { HostelPage, LibraryPage, PlacementsPage, TransportPage } from './pages/CampusServicesPages';
import { HrPayrollInvPage, LmsPage, NonAcademicPage, ReportsPage } from './pages/ReportsAndFuturePages';

const ErpRouter: React.FC = () => {
  const { isAuthenticated, activeNav } = useErp();

  if (!isAuthenticated) return <LoginScreen />;

  const renderPage = () => {
    switch (activeNav) {
      case 'dashboard':
        return <DashboardPage />;
      case 'general-info':
        return <GeneralInfoPage />;
      case 'academics':
        return <AcademicsPage />;
      case 'timetable':
        return <TimetablePage />;
      case 'attendance':
        return <AttendancePage />;
      case 'fees':
        return <FeesPaymentsPage />;
      case 'examinations':
        return <ExaminationsPage />;
      case 'results':
        return <ResultsPage />;
      case 'admissions':
        return <AdmissionsPage />;
      case 'students-parents':
        return <StudentsParentsPage />;
      case 'faculty-depts':
        return <FacultyDeptsPage />;
      case 'iam-audit':
        return <IamAuditPage />;
      case 'data-setup':
        return <DataSetupPage />;
      case 'communication':
        return <CommunicationPage />;
      case 'library':
        return <LibraryPage />;
      case 'hostel':
        return <HostelPage />;
      case 'transport':
        return <TransportPage />;
      case 'placements':
        return <PlacementsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'non-academic':
        return <NonAcademicPage />;
      case 'lms':
        return <LmsPage />;
      case 'hr-payroll-inv':
        return <HrPayrollInvPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  return (
    <ErpProvider>
      <ErpRouter />
    </ErpProvider>
  );
}
