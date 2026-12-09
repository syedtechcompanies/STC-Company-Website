export const pageLoaders = {
  about: () => import('../pages/About.jsx'),
  projectLayout: () => import('../pages/ProjectLayout.jsx'),
  projectDetails: () => import('../pages/ProjectDetials.jsx'),
  services: () => import('../pages/ServicesPage.jsx'),
  serviceDetails: () => import('../pages/ServiceDetails.jsx'),
  projects: () => import('../pages/Projects.jsx'),
  contact: () => import('../pages/Contact.jsx'),
  team: () => import('../pages/Member.jsx'),
  notFound: () => import('../pages/NotFound.jsx'),
};

export function prefetchRoute(path) {
  const key = path.startsWith('/services/')
    ? 'serviceDetails'
    : path.startsWith('/projectDetails/')
      ? 'projectDetails'
      : ({
          '/about': 'about',
          '/projectlayout': 'projectLayout',
          '/services': 'services',
          '/projects': 'projects',
          '/contact': 'contact',
          '/team': 'team',
        })[path];

  pageLoaders[key]?.().catch(() => {});
}
