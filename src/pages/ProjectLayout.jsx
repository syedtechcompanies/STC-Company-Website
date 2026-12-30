import React from 'react'
import SEO from '../services/SEO.jsx'
import LayoutStart from '../components/sections/ProjectLayout/LayoutStart'
import LayoutDetails from '../components/sections/ProjectLayout/LayoutDetails'
import LayoutCarousal from '../components/sections/ProjectLayout/LayoutCarousal'

const ProjectLayout = () => {
  return (

    <div>
      <SEO title="Project Layout | Syed Tech Companies" description="Project showcase layout by Syed Tech Companies." url="https://www.syedtechcompanies.com/projectlayout" robots="noindex, follow" isLocalBusiness={false} />
      <LayoutStart />
      <LayoutDetails />
      <LayoutCarousal/>
    </div>

  )
}

export default ProjectLayout
