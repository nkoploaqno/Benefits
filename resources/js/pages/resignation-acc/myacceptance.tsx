import { Badge } from '@/components/ui/badge';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useDataTableTheme } from '@/hooks/use-datatable-theme';
import AppLayout from '@/layouts/app-layout';
import { Location, User, type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { BuildingIcon, Funnel, MagnifyingGlass, UserCheckIcon } from '@phosphor-icons/react';
import { cva } from 'class-variance-authority';
import { useEffect, useMemo, useState } from 'react';
import DataTable, { TableColumn } from 'react-data-table-component';
import useSWR from 'swr';

interface MyResignationAccProps {
    EmpResID?: number;
    Resignation: {
        [key: string]: any;
        EmpRes_ID: number;
        EmpResRef: string;
        EmployeeNo: string;
        Employee_ID: number;
        FullName: string;
        EffectiveDate: string;
        DateHired: string;
        PersonalEmail: string;
        DepartmentHeadName: string;
        HRName: string;
        HRPosition: string;
        Statu: string;
        ApprovedBy: string;
    }[];
}

const breadcrumbs: BreadcrumbItemType[] = [
    {
        title: 'Acceptance',
        href: '/index',
    },
];
export default function MyAcceptance({ EmpResID }: MyResignationAccProps) {
    const { customStyles } = useDataTableTheme();
    const { auth } = usePage().props;
    const { user } = auth as { user: User; location: Location };
    const WebUrl = import.meta.env.VITE_WEBURL;
    EmpResID = user.info?.Employee_ID ?? 0;

    /** ------------------------------ Variable Declaration ------------------------- */
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    /** ------------------------------ For Data Table [ Acceptance of Resignation Letter ] -------------------------------- */
    const { data: ResignationApproval, isLoading: ResignationApprovalLoading, error } = useSWR(`${WebUrl}/api/resignation-acceptance`);
    const tbl_ResignationApproval = useMemo(() => {
        if (ResignationApproval) {
            return ResignationApproval;
        }
        return [];
    }, [ResignationApproval]);

    /** ----------------------- Status Indicator ---------------------------- */
    type StatusVariant = 'acknowledge' | 'accepted' | 'rejected' | 'revision' | 'pending' | 'expired';

    const ApprovalStatusIndicator = cva('rounded-[0.25rem] flex-shrink-1 p-[0.32rem] justify-center text-sm ', {
        variants: {
            variant: {
                acknowledge: 'bg-[#16a34a] hover:bg-[#22c55e] text-white',
                accepted: 'bg-[#3b82f6] hover:bg-[#60a5fa] text-white',
                rejected: 'bg-[#dc2626] hover:bg-[#ef4444] text-white',
                revision: 'bg-[#d97706] hover:bg-[#f59e0b] text-white',
                pending: 'bg-[#f2f2f2] hover:bg-[#d7d7d8] text-black',
                expired: 'bg-[#80160e] hover:bg-[#9c1b11] text-black',
            },
        },
        defaultVariants: {
            variant: 'pending',
        },
    });

    const statusVariantMap: Record<string, StatusVariant> = {
        Acknowledge: 'acknowledge',
        Accepted: 'accepted',
        Rejected: 'rejected',
        'Subject for Revision': 'revision',
        Pending: 'pending',
        Expired: 'expired',
    };

    const statusLabelMap: Record<StatusVariant, string> = {
        acknowledge: 'Acknowledge',
        accepted: 'Accepted',
        rejected: 'Rejected',
        revision: 'Subject for Revision',
        pending: 'Pending',
        expired: 'Expired',
    };

    const columns = [
        /** -------------- For Multiple [ Accept ] or [ Reject ] ----------------------- */
        // {
        //     name: '',
        //     cell: (row: MyResignationAppProps['Resignation'][number]) =>
        //         row.Status === 'Pending' ? (
        //             <div className="flex w-[2rem] justify-center">
        //                 <input
        //                     type="checkbox"
        //                     value={row.EmpRes_ID}
        //                     checked={chkEmpRes_ID.includes(row.EmpRes_ID)}
        //                     onChange={(e) => handleCheckboxChange(e, row)}
        //                 />
        //             </div>
        //         ) : null,
        //     sortable: false,
        //     width: '50px',
        //     compact: true,
        //     center: true,
        // },
        {
            name: 'Employee No.',
            selector: (row: MyResignationAccProps['Resignation'][number]) => row.EmployeeNo,
            sortable: false,
        },
        {
            name: 'Employee Name',
            selector: (row: MyResignationAccProps['Resignation'][number]) => row.FullName,
            sortable: false,
        },
        {
            name: 'Approved By',
            selector: (row: MyResignationAccProps['Resignation'][number]) => row.ApprovedByName,
            sortable: false,
        },
        {
            name: 'Effective Date',
            selector: (row: MyResignationAccProps['Resignation'][number]) => row.EffectiveDate,
            sortable: false,
        },
        {
            name: 'Date Hired',
            selector: (row: MyResignationAccProps['Resignation'][number]) => row.DateHired,
            sortable: false,
        },
        {
            name: 'Status',
            selector: (row: MyResignationAccProps['Resignation'][number]) => row.Status,
            sortable: false,
            cell: (row: MyResignationAccProps['Resignation'][number]) => {
                const status = row.Status ?? 'Pending';
                const variant: StatusVariant = statusVariantMap[status] ?? 'pending';

                return (
                    <div onClick={() => handleStatusClick(row)} style={{ cursor: 'pointer' }}>
                        <Badge
                            className={`${ApprovalStatusIndicator({
                                variant,
                            })} px-4 py-0.5 text-xs`}
                        >
                            {status}
                        </Badge>
                    </div>
                );
            },
        },
    ];

    const FilterResignationData = tbl_ResignationApproval.filter(
        (item: {
            EmpResRef: string;
            EmployeeNo: string;
            Employee_ID: number;
            FullName: string;
            EffectiveDate: string;
            DateHired: string;
            Status: string;
            ApprovedBy: string;
        }) => {
            const searchTermLower = searchTerm.toLowerCase();
            const matchesSearchTerm =
                (item.EmpResRef && item.EmpResRef.toLowerCase().includes(searchTermLower)) ||
                (item.EmployeeNo && item.EmployeeNo.toLowerCase().includes(searchTermLower)) ||
                (item.FullName && item.FullName.toLowerCase().includes(searchTermLower)) ||
                (item.EffectiveDate && item.EffectiveDate.includes(searchTerm)) ||
                (item.DateHired && item.DateHired.includes(searchTerm)) ||
                (item.Status && item.Status.toLowerCase().includes(searchTermLower)) ||
                (item.ApprovedBy && item.ApprovedBy.toLowerCase().includes(searchTermLower));

            return matchesSearchTerm;
        },
    );
    const [chkEmpRes_ID, setchkEmpRes_ID] = useState<number[]>([]);
    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>, row: MyResignationAccProps['Resignation'][number]) => {
        const emppres_id = row.EmpRes_ID;

        if (e.target.checked) {
            setchkEmpRes_ID((prev) => {
                if (!prev.includes(emppres_id)) {
                    return [...prev, emppres_id];
                }
                return prev;
            });
        } else {
            setchkEmpRes_ID((prev) => prev.filter((id) => id !== emppres_id));
        }
    };
    useEffect(() => {}, [chkEmpRes_ID]);

    const handleStatusClick = (row: MyResignationAccProps['Resignation'][number]) => {
        router.get(route('viewHistoryAcc', { EmpRes_ID: row.EmpRes_ID }));
    };
    /** ----------- For Loading ------------------------- */
    useEffect(() => {
        if (!ResignationApprovalLoading) {
            const timer = setTimeout(() => {
                setLoading(false);
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [ResignationApprovalLoading]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="MY ACCEPTANCE" />

            <div className="w-full space-y-6 px-4 py-6 md:px-8 lg:px-16">
                <div className="flex flex-col gap-y-2 text-xs font-medium text-gray-700 md:flex-row md:items-center md:justify-between">
                    <Breadcrumb className="text-[0.70rem]">
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <UserCheckIcon></UserCheckIcon>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <BreadcrumbLink>{user.info?.EmployeeNo}</BreadcrumbLink>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Employee Number</p>
                                    </TooltipContent>
                                </Tooltip>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <BreadcrumbPage className="text-[0.75rem] font-semibold">{user.info?.FullName}</BreadcrumbPage>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Employee Name</p>
                                    </TooltipContent>
                                </Tooltip>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>

                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink className="text-[0.75rem]">
                                    <BuildingIcon></BuildingIcon>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <BreadcrumbLink className="text-[0.75rem]">{user.info?.location?.LocationCode}</BreadcrumbLink>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Location Code</p>
                                    </TooltipContent>
                                </Tooltip>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <BreadcrumbPage className="text-[0.75rem] font-semibold">{user.info?.location?.Location}</BreadcrumbPage>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Location</p>
                                    </TooltipContent>
                                </Tooltip>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>
            </div>
            {ResignationApprovalLoading ? (
                <div className="flex flex-col items-center justify-center gap-4 py-10">
                    <div className="relative flex h-12 w-12 items-center justify-center">
                        <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-blue-400 border-t-transparent"></div>
                        <div className="absolute h-10 w-10 rounded-full bg-blue-100"></div>
                    </div>
                    <span className="animate-pulse text-sm font-medium text-gray-600">Loading, please wait...</span>
                </div>
            ) : (
                <>
                    <div className="bg-background flex w-full items-center gap-4 border-gray-200 p-6 md:px-8 lg:px-16">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="Search..."
                                className="focus:bg-background h-10 w-full rounded-sm border px-4 pr-10 text-sm text-gray-800 shadow-inner transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:outline-none dark:text-white focus:dark:text-white"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <div className="absolute inset-y-0 right-3 flex items-center justify-center">
                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-400">
                                    <MagnifyingGlass size={14} weight="bold" className="text-white" />
                                </div>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="bg-background flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm shadow-sm transition focus:ring-2 focus:ring-blue-100 focus:outline-none dark:hover:bg-[#161616]"
                        >
                            <Funnel size={16} weight="bold" />
                            <span>Filter</span>
                        </button>
                    </div>
                    <div className="bg-background flex w-full items-center gap-4 border-gray-200 p-6 md:px-8 lg:px-16">
                        <div className="w-full">
                            <DataTable
                                columns={columns as TableColumn<MyResignationAccProps['Resignation'][number]>[]}
                                data={FilterResignationData}
                                pagination
                                paginationPerPage={10}
                                paginationRowsPerPageOptions={[5, 10, 20, 30, 50]}
                                noDataComponent={<div className="py-4 text-center">No Data Available.</div>}
                                defaultSortFieldId={1}
                                noHeader={false}
                                className="w-full text-xs"
                                customStyles={customStyles}
                                onRowClicked={(row) => {
                                    // if (row.Status === 'Pending') {
                                    router.get(route('viewHistoryAcc', { EmpRes_ID: row.EmpRes_ID }));
                                    // }
                                }}
                            />
                        </div>
                    </div>
                </>
            )}
        </AppLayout>
    );
}
