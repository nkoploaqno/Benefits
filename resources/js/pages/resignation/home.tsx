import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { Location, User, type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import DocViewer, { DocViewerRenderers } from '@cyntler/react-doc-viewer';
import '@cyntler/react-doc-viewer/dist/index.css';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { ArrowCounterClockwise, BuildingIcon, Check, PaperPlaneTilt, PencilSimple, UserCheckIcon, X } from '@phosphor-icons/react';
import axios from 'axios';
import { Eye, Upload, UploadCloud } from 'lucide-react';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast, Toaster } from 'sonner';
import Swal from 'sweetalert2';
import useSWR, { mutate } from 'swr';
import { z } from 'zod';
interface EffectivityDateProps {
    EffectivityDate: string;
    DateStart: string;
    DateEnd: string;
}

interface MyResignationProps {
    EmpResID?: number;
}

const breadcrumbs: BreadcrumbItemType[] = [
    {
        title: 'Resignation Letter',
        href: '/index',
    },
];

const ResignationSchema = z.object({
    ResignationFileName: z.string().optional(),
    EffectiveDate: z.string().min(1, { message: 'Effective Date is required.' }),
    PersonalEmail: z.string().nonempty({ message: 'Personal Email is required.' }).email({ message: 'Invalid email format.' }),
    Reason: z.string().min(1, { message: 'Reason is required.' }),
    // MyHubEffectiveDate: z.string().min(1, { message: 'MyhubEffective Date is required.' }),
    MyHubEffectiveDate: z.string().optional(),
});
const defaultValues = {
    ResignationFileName: '',
    EffectiveDate: '',
    PersonalEmail: '',
    Reason: '',
    MyHubEffectiveDate: '',
} satisfies z.infer<typeof ResignationSchema>;

export default function Home({ EmpResID }: MyResignationProps) {
    const { auth } = usePage().props;
    const { user } = auth as { user: User; location: Location };
    const WebUrl = import.meta.env.VITE_WEBURL;

    EmpResID = user.info?.Employee_ID ?? 0;
    const form = useForm<z.infer<typeof ResignationSchema>>({
        resolver: zodResolver(ResignationSchema),
        defaultValues: getDefaultValues,
    });

    /** ------------------------- Variable Declaration -------------------- */

    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingSubmit, setisLoadingSubmit] = useState(false);
    const [docs, setDocs] = useState<{ uri: string; name: string; size: number }[]>([]);
    const [isChange, setisChange] = useState(0);
    const [WithdrawreasonCount, setWithdrawreasonCount] = useState(0);
    const [reasonCount, setReasonCount] = useState(0);
    const [statusIndicator, setstatusIndicator] = useState(0);
    const [statusIndicatorRecjDec, setstatusIndicatorRecjDec] = useState(0);
    const [isSubmitted, setisSubmitted] = useState(0);
    const [isTotalApprover, setisTotalApprover] = useState(0);
    const [isTotalApproved, setisTotalApproved] = useState(0);
    const [EmpRes_ID, setEmpRes_ID] = useState(0);
    const [isResignationFile, setisResignationFile] = useState('');
    const [isWithdrawReason, setWithdrawReason] = useState('');
    const [isWithdrawal, setisWithdrawal] = useState(false);
    const reasonValue = useWatch({ control: form.control, name: 'Reason' });
    const { watch } = form;
    const Reason = watch('Reason');
    const EffectiveDate = watch('EffectiveDate');
    const PersonalEmail = watch('PersonalEmail');

    /** ------------------------- Fetching Existing File -------------------- */
    useEffect(() => {
        const fetchFile = async () => {
            if (!isResignationFile || !EmpRes_ID) return;

            setIsLoading(true);

            const fileUrl = `${WebUrl}/resignation/${EmpRes_ID}/${isResignationFile}`;
            const sizeUrl = `${WebUrl}/resignation/${EmpRes_ID}/${isResignationFile}/size`;
            try {
                const response = await fetch(fileUrl, { method: 'HEAD' });
                const responseSize = await fetch(sizeUrl);
                const contentLength = response.headers.get('content-length');
                const data = await responseSize.json();
                const sizeInBytes = data.size || 0;

                const newDoc = {
                    uri: fileUrl,
                    name: isResignationFile,
                    size: sizeInBytes,
                };

                setDocs([newDoc]);
            } catch (error) {
                console.error('Error getting file size:', error);
                const newDoc = {
                    uri: fileUrl,
                    name: isResignationFile,
                    size: 0,
                };
                setDocs([newDoc]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchFile();
    }, [isResignationFile, EmpRes_ID]);

    useEffect(() => {
        setReasonCount(reasonValue?.length ?? 0);
    }, [reasonValue]);

    useEffect(() => {
        const count = Math.min(isWithdrawReason?.length ?? 0, 150);
        setWithdrawreasonCount(count);
    }, [isWithdrawReason]);
    /** ------------------------- Progress Detail Resignation -------------------- */
    const [progress, setProgress] = useState<number>(0);

    useEffect(() => {
        let computedProgress = 0;
        let updatedTotalApproved = isTotalApproved;
        if (statusIndicatorRecjDec === 1) {
            updatedTotalApproved += statusIndicatorRecjDec;
        }
        if (isTotalApprover > 0) {
            computedProgress = (updatedTotalApproved / isTotalApprover) * 100;
            // Cap at 100%
            computedProgress = Math.min(computedProgress, 100);
        }
        setProgress(computedProgress);
    }, [isTotalApprover, isTotalApproved, statusIndicatorRecjDec]);

    /** ------------------------- Progress Detail Resignation -------------------- */

    /** ------------------------- For Status Indicator Color --------------- */
    type StatusKey = 1 | 2 | 3 | 4 | 5 | 6;

    const statusMap: Record<StatusKey, { label: string; color: string }> = {
        1: { label: 'Pending', color: 'text-yellow-600' },
        2: { label: 'Acknowledge', color: 'text-[#16a34a]' },
        3: { label: 'Accepted', color: 'text-[#3b82f6]' },
        4: { label: 'Subject for Revision', color: 'text-[#d97706]' },
        5: { label: 'Rejected', color: 'text-[#f2f2f2]' },
        6: { label: 'Expired', color: 'text-[#80160e]' },
    };

    /** ------------------------- For Status Indicator Color --------------- */
    async function getDefaultValues(): Promise<z.infer<typeof ResignationSchema>> {
        setIsLoading(true);
        try {
            if (!EmpResID) {
                return defaultValues;
            }
            const { data } = await axios(`${WebUrl}/api/resignation`);
            if (!data) {
                return defaultValues;
            }
            /** -------- 1 - Pending | 2 - Approved | 3 - Accepted | 4 - Cancelled |  5 - Declined ------ */
            if (Array.isArray(data) && data.length > 0) {
                setisSubmitted(1);
                setisTotalApprover(data[0].TotalApprover);
                setisTotalApproved(data[0].TotalApproved);
                setisResignationFile(data[0].ResignationFileName);
                setEmpRes_ID(data[0].EmpRes_ID);
                if (data[0].DeclinedDate != null) {
                    setstatusIndicator(4);
                    toast('Notification', {
                        description: <span style={{ color: 'white' }}>Your Resignation is Subject for Revision. Please update the details</span>,
                        duration: Infinity,
                        style: {
                            backgroundColor: '#dc2626',
                            padding: '1rem 1.5rem',
                            borderRadius: '0.375rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            color: 'white',
                        },
                    });
                    setstatusIndicatorRecjDec(1);
                } else if (data[0].CancelledDate != null) {
                    setstatusIndicator(5);
                    setstatusIndicatorRecjDec(1);
                } else if (data[0].AcceptedDate != null) {
                    setstatusIndicator(3);
                } else if (data[0].ApprovedDate != null) {
                    setstatusIndicator(2);
                } else if (data[0].isExpired == 1) {
                    setstatusIndicator(6);
                    toast('Notification', {
                        description: <span style={{ color: 'white' }}>Your Resignation has been expired. Please update the Effective Date</span>,
                        duration: Infinity,
                        style: {
                            backgroundColor: '#dc2626',
                            padding: '1rem 1.5rem',
                            borderRadius: '0.375rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            color: 'white', // this applies to whole toast container
                        },
                    });
                } else {
                    setstatusIndicator(1);
                }
            }
            return {
                ResignationFileName: data[0].ResignationFileName || '',
                EffectiveDate: data[0].EffectiveDate || '',
                PersonalEmail: data[0].PersonalEmail || '',
                Reason: data[0].Reason || '',
                MyHubEffectiveDate: data[0].EffectivityDate,
            };
        } catch (error) {
            return defaultValues;
        } finally {
            setIsLoading(false);
        }
    }
    /** ------------------------- Fetching Effectivity Date ---------------------------------- */
    const SelectedEffectiveDate = form.getValues('EffectiveDate') ?? EffectiveDate;
    const { data: EffectivityList, isLoading: EffectivityListLoading } = useSWR<EffectivityDateProps[]>(
        SelectedEffectiveDate ? `${WebUrl}/api/resignation/get-effectivity-date/${SelectedEffectiveDate}` : null,
    );
    useEffect(() => {
        if (EffectivityList && EffectivityList.length > 0) {
            form.setValue('MyHubEffectiveDate', EffectivityList[0].EffectivityDate);
        }
    }, [EffectivityList, form]);

    /** ------------------------- For ResignationFileName ---------------------------------- */
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [viewMode, setViewMode] = useState(false);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (!selectedFile) return;
        if (selectedFile) {
            setFile(selectedFile);
        }
        setisChange(1);
        const blobUrl = URL.createObjectURL(selectedFile);

        setDocs([{ uri: blobUrl, name: selectedFile.name, size: selectedFile.size }]);
    };
    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleUploadNew = () => {
        setFile(null);
        setDocs([]);
        setViewMode(false);
    };

    /** ------------------------- Submition Function [Submit Button] -------------------------------- */
    const onSubmit = async (values: z.infer<typeof ResignationSchema>) => {
        setisLoadingSubmit(true);
        try {
            const result = await Swal.fire({
                title: 'Warning',
                text: 'Are you sure you want to send your resignation?',
                icon: 'warning',
                showCancelButton: true,
                cancelButtonText: 'Cancel',
                confirmButtonText: 'Yes',
                confirmButtonColor: '#1f878f',
                cancelButtonColor: '#d33',
                allowOutsideClick: false,
            });
            if (result.isConfirmed) {
                try {
                    const formData = new FormData();
                    Object.entries(values).forEach(([key, value]) => {
                        formData.append(key, value as string);
                    });

                    if (file) {
                        formData.append('ResignationFileName', file);
                    }

                    const response = await axios.post(`${WebUrl}/api/resignation/insert-resignation`, formData, {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                        },
                    });
                    const isSuccess = response.data.num > 0;
                    const title = isSuccess ? 'Success' : 'Error';
                    const icon = isSuccess ? 'success' : 'error';

                    await Swal.fire({
                        title,
                        text: response.data.msg,
                        icon,
                        confirmButtonText: 'Ok',
                        confirmButtonColor: '#1f878f',
                        allowOutsideClick: false,
                    }).then(() => {
                        if (response.data.num > 0) {
                            router.get(route('myresignation'));
                        } else {
                            setisLoadingSubmit(false);
                        }
                    });
                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : String(error);
                    await Swal.fire({
                        title: 'Error',
                        text: errorMessage,
                        icon: 'error',
                        confirmButtonText: 'Ok',
                        confirmButtonColor: '#1f878f',
                        allowOutsideClick: false,
                    });
                    setisLoadingSubmit(false);
                }
            } else {
                setisLoadingSubmit(false);
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            await Swal.fire({
                title: 'Error',
                text: errorMessage,
                icon: 'error',
                confirmButtonText: 'Ok',
                confirmButtonColor: '#1f878f',
                allowOutsideClick: false,
            }).then(() => {
                location.reload();
            });
            setisLoadingSubmit(false);
        }
    };
    /** ------------------------- Submition Function [Update Button] -------------------------------- */

    const onUpdate = async (values: z.infer<typeof ResignationSchema>) => {
        setisLoadingSubmit(true);
        try {
            const formData = new FormData();
            Object.entries(values).forEach(([key, value]) => {
                formData.append(key, value as string);
            });

            if (file) {
                formData.append('ResignationFileName', file);
            }
            formData.append('isChange', String(isChange));
            formData.append('EmpRes_ID', String(EmpRes_ID));
            const response = await axios.post(`${WebUrl}/api/resignation/update-resignation`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            const isSuccess = response.data.num > 0;
            const title = isSuccess ? 'Success' : 'Error';
            const icon = isSuccess ? 'success' : 'error';

            await Swal.fire({
                title,
                text: response.data.msg,
                icon,
                confirmButtonText: 'Ok',
                confirmButtonColor: '#1f878f',
                allowOutsideClick: false,
            }).then(() => {
                if (isSuccess) {
                    location.reload();
                }
            });

            mutate(`${WebUrl}api/resignation`);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            await Swal.fire({
                title: 'Error',
                text: errorMessage,
                icon: 'error',
                confirmButtonText: 'Ok',
                confirmButtonColor: '#1f878f',
                allowOutsideClick: false,
            }).then(() => {
                location.reload();
            });
        }
    };

    /** ------------------------- Submition Function [Withdraw Resignation Button] -------------------------------- */
    const handleWithdrawConfirm = async () => {
        try {
            const formData = new FormData();
            formData.append('WithdrawReason', String(isWithdrawReason));
            formData.append('EmpRes_ID', String(EmpRes_ID));
            const response = await axios.post(`${WebUrl}/api/resignation/withdraw-resignation`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            const isSuccess = response.data.num > 0;
            const title = isSuccess ? 'Success' : 'Error';
            const icon = isSuccess ? 'success' : 'error';

            await Swal.fire({
                title,
                text: response.data.msg,
                icon,
                confirmButtonText: 'Ok',
                confirmButtonColor: '#1f878f',
                allowOutsideClick: false,
            }).then(() => {
                if (isSuccess) {
                    location.reload();
                }
            });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            await Swal.fire({
                title: 'Error',
                text: errorMessage,
                icon: 'error',
                confirmButtonText: 'Ok',
                confirmButtonColor: '#1f878f',
                allowOutsideClick: false,
            });
        }
    };
    /** ----------- For Loading ------------------------- */
    useEffect(() => {
        if (!isLoading) {
            const timer = setTimeout(() => {
                setIsLoading(false);
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [isLoading]);
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Resignation Letter" />
            <Toaster position="top-right" />
            {isLoading ? (
                <div className="flex flex-col items-center justify-center gap-4 py-10">
                    <div className="relative flex h-12 w-12 items-center justify-center">
                        <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-blue-400 border-t-transparent"></div>
                        <div className="absolute h-10 w-10 rounded-full bg-blue-100"></div>
                    </div>
                    <span className="animate-pulse text-sm font-medium text-gray-600">Loading, please wait...</span>
                </div>
            ) : (
                <>
                    {' '}
                    <div className="w-full space-y-6 px-4 py-6 md:px-8 lg:px-16">
                        {/* Breadcrumbs */}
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
                                                <BreadcrumbPage className="text-[0.75rem]">{user.info?.FullName}</BreadcrumbPage>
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
                                                <BreadcrumbPage className="text-[0.75rem]">{user.info?.location?.Location}</BreadcrumbPage>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Location</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                        {/* ----------------For STATUS INDICATION Pending | Approved | Accepted -------------------- */}

                        {isSubmitted === 1 && (
                            <>
                                <Card className="bg-background h-12 w-full rounded-md shadow-sm">
                                    <CardContent className="flex h-full items-center px-4 py-0">
                                        <div className="flex w-full items-center justify-between text-sm">
                                            <span className="font-semibold text-gray-800 dark:text-white">Approval Status & Progress</span>
                                            <div className="flex w-[60%] items-center gap-2">
                                                <span className="text-xs text-gray-500">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <b className="text-gray-600 dark:text-white">
                                                                {Number(isTotalApproved) +
                                                                    (Number(statusIndicatorRecjDec) > 0 ? Number(statusIndicatorRecjDec) : 0)}
                                                            </b>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Total Approved</p>
                                                        </TooltipContent>
                                                    </Tooltip>{' '}
                                                    /{' '}
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <b className="text-green-600">{isTotalApprover}</b>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Total Approver</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </span>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Progress className="h-2 flex-1 rounded-full bg-gray-200" value={progress} />
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Progress</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                                <span className="text-xs text-gray-500 dark:text-white">{progress.toFixed(0)}%</span>

                                                <span
                                                    className={`rounded px-2 py-0.5 text-xs font-semibold ${
                                                        statusMap[statusIndicator as StatusKey]?.color ?? 'bg-gray-300 text-gray-700'
                                                    }`}
                                                >
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <b>[ {statusMap[statusIndicator as StatusKey]?.label ?? 'Unknown'} ]</b>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Status</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </>
                        )}

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4">
                                {/* Upload Card */}
                                {/* {isSubmitted === 0 ? <></> : <></>} */}
                                {docs.length ? (
                                    <Card className="w-full border shadow-sm">
                                        <CardContent className="p-0">
                                            {viewMode ? (
                                                <div className="flex flex-col items-center p-2">
                                                    <div className="bg-background mb-4 w-full max-w-3xl overflow-auto rounded-md border shadow-sm">
                                                        {/* <DocViewer documents={resignationDocuments} pluginRenderers={DocViewerRenderers} /> */}

                                                        <DocViewer
                                                            documents={docs}
                                                            pluginRenderers={DocViewerRenderers}
                                                            className="w-full"
                                                            config={{
                                                                header: {
                                                                    disableHeader: false,
                                                                    disableFileName: false,
                                                                    retainURLParams: false,
                                                                },
                                                            }}
                                                            style={{ height: '400px' }}
                                                        />
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        onClick={() => setViewMode(false)}
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-4"
                                                    >
                                                        Close
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between border-b p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="rounded-md bg-gray-100 p-2"></div>
                                                        <div>
                                                            <p className="font-medium">{docs[0]?.name || ''}</p>
                                                            <p className="text-sm text-gray-500">{(docs[0]?.size / 1024).toFixed(2)} KB</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button type="button" onClick={() => setViewMode(true)} variant="outline" size="sm">
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            {isLoading ? 'Loading...' : 'View'}
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            onClick={handleUploadNew}
                                                            variant="outline"
                                                            size="sm"
                                                            disabled={isTotalApproved > 0} // Disable when isTotalApproved > 0
                                                        >
                                                            <Upload className="mr-2 h-4 w-4" />
                                                            Upload New
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card className="w-full border-2 border-dashed border-gray-300 shadow-sm transition hover:border-blue-400">
                                        <CardContent className="p-12">
                                            <div
                                                className={`cursor-pointer text-center transition-colors ${
                                                    dragActive ? 'rounded-lg bg-blue-600 p-8 text-white' : 'text-gray-500'
                                                }`}
                                                onDragEnter={handleDrag}
                                                onDragLeave={handleDrag}
                                                onDragOver={handleDrag}
                                                onDrop={handleDrop}
                                            >
                                                <div className="mb-4">
                                                    <p className="mb-1 text-lg font-medium dark:text-white">
                                                        Drop your signed resignation letter here
                                                    </p>
                                                    <p className="text-sm text-gray-400 dark:text-white">or</p>
                                                </div>
                                                <div className="relative mt-4 inline-block">
                                                    <FormField
                                                        control={form.control}
                                                        name="ResignationFileName"
                                                        render={({ field }) => (
                                                            <div>
                                                                <input
                                                                    type="file"
                                                                    // onChange={(e) => {
                                                                    //     handleFileChange(e);
                                                                    //     field.onChange(e);
                                                                    // }}
                                                                    onChange={handleFileChange}
                                                                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                                                    accept=".pdf,.jpg,.jpeg,.png"
                                                                />
                                                                {/* Visible button styled as file input */}
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    className="bg-background text-black hover:bg-gray-100 dark:text-white"
                                                                >
                                                                    <UploadCloud className="mr-2 h-4 w-4" />
                                                                    Choose file...
                                                                </Button>
                                                            </div>
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                                {/* Fields Card */}
                                <Card className="bg-background w-full border">
                                    <CardContent className="space-y-6 p-6">
                                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <FormField
                                                    control={form.control}
                                                    name={'EffectiveDate'}
                                                    render={({ field }) => (
                                                        <FormItem className="mt-1">
                                                            <FormLabel className="text-foreground">
                                                                Effective Date <span className="text-red-600">*</span>
                                                            </FormLabel>
                                                            <FormControl>
                                                                <Input
                                                                    {...field}
                                                                    type="date"
                                                                    min={new Date().toISOString().split('T')[0]}
                                                                    className="bg-background w-full rounded-[0.25rem] border border-gray-300 text-sm text-gray-900 shadow-sm transition duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:focus:border-blue-400 dark:focus:ring-blue-800 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:dark:invert"
                                                                    disabled={isTotalApproved > 0}
                                                                />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <FormField
                                                    control={form.control}
                                                    name={'PersonalEmail'}
                                                    render={({ field }) => (
                                                        <FormItem className="mt-1">
                                                            <FormLabel className="text-foreground">
                                                                Active Personal Email <span className="text-red-600">*</span>
                                                            </FormLabel>
                                                            <FormControl>
                                                                <Input
                                                                    {...field}
                                                                    type="email"
                                                                    className="bg-background w-full rounded-[0.25rem] border border-gray-300 text-sm text-gray-900 shadow-sm transition duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:focus:border-blue-400 dark:focus:ring-blue-800 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:dark:invert"
                                                                    disabled={isTotalApproved > 0}
                                                                />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <FormField
                                                control={form.control}
                                                name={'Reason'}
                                                render={({ field }) => (
                                                    <FormItem className="mt-1">
                                                        <FormLabel className="text-foreground">
                                                            Reason <span className="text-red-600">*</span>
                                                        </FormLabel>
                                                        <FormControl>
                                                            <div>
                                                                <Textarea
                                                                    {...field}
                                                                    maxLength={500}
                                                                    placeholder="Please provide the reason for your resignation"
                                                                    onChange={(e) => {
                                                                        field.onChange(e);
                                                                        setReasonCount(e.target.value.length);
                                                                    }}
                                                                    disabled={isTotalApproved > 0}
                                                                    className="bg-background min-h-[120px] w-full resize-none rounded-[0.25rem] border border-gray-300 text-sm text-gray-900 shadow-sm transition duration-200 focus:border-blue-500 focus:ring focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:focus:border-blue-400 dark:focus:ring-blue-800 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:dark:invert"
                                                                    // className="min-h-[120px] resize-none border-gray-300 bg-background focus:border-blue-500 focus:ring-blue-500"
                                                                />
                                                                <div className="mt-1 text-right text-xs text-gray-500 dark:text-white">
                                                                    {reasonCount}/500 characters
                                                                </div>
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="hidden grid-cols-1 gap-6 md:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name={'MyHubEffectiveDate'}
                                                render={({ field }) => (
                                                    <FormItem className="mt-1">
                                                        <FormLabel className="text-foreground">
                                                            Myhub Effectivity Date <span className="text-red-600">*</span>
                                                        </FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                {...field}
                                                                type="date"
                                                                className="w-full rounded-[0.25rem] border border-gray-300 text-sm shadow-sm transition duration-200 focus:border-[#fafafa] focus:ring focus:ring-[#fafafa]"
                                                                disabled={isTotalApproved > 0}
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                <div className="mt-4 flex justify-end space-x-4">
                                    {isSubmitted === 0 ? (
                                        <Button
                                            type="button"
                                            className="flex cursor-pointer items-center gap-2 rounded-sm bg-blue-600 px-10 py-3 text-white shadow-md transition hover:bg-blue-700"
                                            onClick={form.handleSubmit(onSubmit)}
                                            disabled={isLoadingSubmit || !Reason || !EffectiveDate || !PersonalEmail || docs.length === 0}
                                        >
                                            <PaperPlaneTilt size={20} weight="bold" />
                                            {isLoadingSubmit ? 'Loading...' : 'Submit'}
                                        </Button>
                                    ) : (
                                        <>
                                            {/* Withdraw Resignation button triggers the Dialog */}
                                            <AlertDialog open={isWithdrawal} onOpenChange={setisWithdrawal}>
                                                <AlertDialogTrigger asChild>
                                                    <Button
                                                        type="button"
                                                        className="flex cursor-pointer items-center gap-2 rounded-sm bg-red-600 px-10 py-3 text-white shadow-md transition hover:bg-red-700"
                                                        onClick={() => setisWithdrawal(true)}
                                                        disabled={isLoadingSubmit || isTotalApproved > 0}
                                                    >
                                                        <ArrowCounterClockwise size={20} weight="bold" />
                                                        {isLoadingSubmit ? 'Loading...' : ' Withdraw Resignation'}{' '}
                                                    </Button>
                                                </AlertDialogTrigger>

                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle className="text-[1rem] text-[#000000]">
                                                            Withdraw Resignation
                                                        </AlertDialogTitle>
                                                        <AlertDialogDescription className="text-sm text-gray-500">
                                                            Please indicate reason for withdrawal
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>

                                                    <div className="mt-2">
                                                        <textarea
                                                            className="w-full resize-none rounded-[0.25rem] border border-gray-300 p-2 text-sm shadow-sm transition duration-200 focus:border-white focus:ring focus:ring-gray-100"
                                                            rows={2}
                                                            maxLength={200}
                                                            value={isWithdrawReason}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                setWithdrawReason(value);
                                                            }}
                                                        ></textarea>
                                                        <div className="mt-1 text-right text-xs text-gray-500">
                                                            {WithdrawreasonCount}/150 characters
                                                        </div>
                                                    </div>

                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel
                                                            type="button"
                                                            className="cursor-pointer rounded-[0.25rem] bg-[#ffffff] text-black hover:bg-[#ebebeb]"
                                                        >
                                                            <X size={20} weight="bold" />
                                                            {isLoadingSubmit ? 'Loading...' : 'Cancel'}{' '}
                                                        </AlertDialogCancel>
                                                        <AlertDialogAction
                                                            type="button"
                                                            className="cursor-pointer rounded-[0.25rem] bg-blue-600 px-10 py-3 text-white shadow-md transition hover:bg-blue-700"
                                                            onClick={handleWithdrawConfirm}
                                                            disabled={!isWithdrawReason.trim() || isLoadingSubmit}
                                                        >
                                                            <Check size={20} weight="bold" />
                                                            {isLoadingSubmit ? 'Loading...' : 'Yes'}{' '}
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>

                                            <Button
                                                type="submit"
                                                className="flex cursor-pointer items-center gap-2 rounded-sm bg-blue-600 px-10 py-3 text-white shadow-md transition hover:bg-blue-700"
                                                onClick={form.handleSubmit(onUpdate)}
                                                disabled={
                                                    isTotalApproved > 0 ||
                                                    !Reason ||
                                                    !EffectiveDate ||
                                                    !PersonalEmail ||
                                                    docs.length === 0 ||
                                                    isLoadingSubmit
                                                }
                                            >
                                                <PencilSimple size={20} weight="bold" />
                                                {isLoadingSubmit ? 'Loading...' : 'Update'}{' '}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </form>
                        </Form>
                    </div>
                </>
            )}
        </AppLayout>
    );
}
