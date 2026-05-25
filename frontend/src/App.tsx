import { useState } from 'react'
import BulkRenameTab from './views/bulkRename'
import Sidebar from './components/common/sidebar/Sidebar'
import type { SidebarCategory, Sublink } from './components/common/sidebar/Sidebar'
import TabView from './components/wrappers/TabView'
import { Utils } from './app.config'
import PassportSizePhoto from './views/passportPhoto'
import EncryptImage from './views/pdfEncrypt'

const sidebarData: SidebarCategory[] = [
  {
    category: "File Utils",
    sublinks: [
      {
        tool: Utils.BULK_RENAME,
        link: <BulkRenameTab />,
        tags: ["rename", "files", "batch", "bulk"]
      }
    ]
  },
  {
    category: "Print Utils",
    sublinks: [
      {
        tool: Utils.PASSPORT_PHOTO,
        link: <PassportSizePhoto />,
        tags: ["passport", "photo", "print"]
      }
    ]
  },
  {
    category: "PDF Utils",
    sublinks: [
      {
        tool: Utils.PDF_ENCRYPTION,
        link: <EncryptImage />,
        tags: ["pdf", "encryption", "security", "password", "protect"]
      }
    ]
  }
]

const App = () => {
  const [activeSublink, setActiveSublink] = useState<Sublink>(sidebarData[0].sublinks[0])

  return (
    <div className="flex">
      <Sidebar
        data={sidebarData}
        activeTool={activeSublink.tool}
        onSelect={(sublink) => setActiveSublink(sublink)}
      />
      <TabView>
        {activeSublink.link}
      </TabView>
    </div>
  )
}

export default App
