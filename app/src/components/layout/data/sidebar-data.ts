import {
  Briefcase,
  LayoutDashboard,
  Palette,
  Settings,
  UserCog,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'Recrutador SESI',
    email: 'recrutador@sesi.org.br',
    avatar: '',
  },
  navGroups: [
    {
      title: 'Geral',
      items: [
        {
          title: 'Vagas',
          url: '/vagas',
          icon: Briefcase,
        },
        {
          title: 'Dashboard',
          url: '/',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: 'Sistema',
      items: [
        {
          title: 'Configurações',
          icon: Settings,
          items: [
            {
              title: 'Perfil',
              url: '/settings',
              icon: UserCog,
            },
            {
              title: 'Aparência',
              url: '/settings/appearance',
              icon: Palette,
            },
          ],
        },
      ],
    },
  ],
}
