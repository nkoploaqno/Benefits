import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Location, User, type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { CheckCheckIcon, CheckIcon, FileSignatureIcon, FileTextIcon } from 'lucide-react';
import AppLogo from './app-logo';

const WebUrl = '/OnlineResignation';

const mainNavItems: NavItem[] = [
    {
        title: 'My Resignation Letter',
        href: `${WebUrl}/resignation/home`,
        icon: FileSignatureIcon,
    },
    {
        title: 'Acknowledgement',
        href: `${WebUrl}/resignation-app/myapproval`,
        icon: CheckIcon,
    },
    {
        title: 'Acceptance',
        href: `${WebUrl}/resignation-acc/myacceptance`,
        icon: CheckCheckIcon,
    },
    {
        title: 'Reports',
        href: `${WebUrl}/resignation-report/report`,
        icon: FileTextIcon,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const { user } = auth as { user: User; location: Location };

    const filteredNavItems = mainNavItems.filter((item) => {
        const title = item.title.trim();
        if (user.info?.PositionLevel_ID >= 4) {
            return title != 'Acknowledgement' && title != 'Acceptance' && title != 'Reports';
        }
        if (user.info?.Department_ID != 7 && title == 'Reports') {
            return false;
        }
        return true;
    });

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/OnlineResignation" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="mb-0.5 truncate leading-none font-semibold">
                <NavMain items={filteredNavItems} />
            </SidebarContent>

            <SidebarFooter>
                {/* <NavFooter items={footerNavItems} className="mt-auto" /> */}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
