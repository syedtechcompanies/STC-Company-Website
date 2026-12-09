import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from '../components/layout/layout.jsx';
import Home from '../pages/Home.jsx';
import { pageLoaders } from './pageLoaders.js';

const About = lazy(pageLoaders.about);
const ProjectLayout = lazy(pageLoaders.projectLayout);
const ProjectDetails = lazy(pageLoaders.projectDetails);
const ServicesPage = lazy(pageLoaders.services);
const ServiceDetails = lazy(pageLoaders.serviceDetails);
const Projects = lazy(pageLoaders.projects);
const ContactPage = lazy(pageLoaders.contact);
const Member = lazy(pageLoaders.team);
const NotFound = lazy(pageLoaders.notFound);

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projectlayout" element={<ProjectLayout />} />
        <Route path="/projectDetails/:id" element={<ProjectDetails />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:subServiceId/:serviceId" element={<ServiceDetails />} />
        <Route path="/team" element={<Member />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
