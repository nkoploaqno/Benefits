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
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { Location, User, type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import DocViewer, { DocViewerRenderers } from '@cyntler/react-doc-viewer';
import '@cyntler/react-doc-viewer/dist/index.css';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { BuildingIcon, Check, DiceOneIcon, UserCheckIcon, X } from '@phosphor-icons/react';
import axios from 'axios';
import { Eye, SkipBack } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast, Toaster } from 'sonner';
import Swal from 'sweetalert2';
import { z } from 'zod';

interface EmployeeResignationProps {
    EmpResID?: number;
}

const breadcrumbs: BreadcrumbItemType[] = [
    {
        title: 'Resignation Details',
        href: '/index',
    },
];

const ResignationSchema = z.object({
    ResignationFileName: z.string().optional(),
    EffectiveDate: z.string().min(1, { message: 'Effective Date is required.' }),
    PersonalEmail: z.string().nonempty({ message: 'Personal Email is required.' }).email({ message: 'Invalid email format.' }),
    Reason: z.string().min(1, { message: 'Reason is required.' }),
});

const defaultValues = {
    ResignationFileName: '',
    EffectiveDate: '',
    PersonalEmail: '',
    Reason: '',
} satisfies z.infer<typeof ResignationSchema>;

export default function History({ EmpResID }: EmployeeResignationProps) {
    const { auth } = usePage().props;
    const { user } = auth as { user: User; location: Location };
    const WebUrl = import.meta.env.VITE_WEBURL;

    const form = useForm<z.infer<typeof ResignationSchema>>({
        resolver: zodResolver(ResignationSchema),
        defaultValues: getDefaultValues,
    });

    /** ------------------------- Variable Declaration -------------------- */
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingSubmit, setisLoadingSubmit] = useState(false);
    const [docs, setDocs] = useState<{ uri: string; name: string; size: number }[]>([]);
    const [viewMode, setViewMode] = useState(false);
    const [DeclinedReasonCount, setDeclinedReasonCount] = useState(0);
    const [isSubmitted, setisSubmitted] = useState(0);
    const [isEmployeeName, setisEmployeeName] = useState('');
    const [isResignationFile, setisResignationFile] = useState('');
    const [isDeclineReason, setDeclinedReason] = useState('');
    const [isDecline, setDecline] = useState(false);
    const [isExpired, setisExpired] = useState(0);
    const [isStatus, setisSTatus] = useState('');
    const { props } = usePage();
    const EmpRes_ID = props.EmpRes_ID;
    async function getDefaultValues(): Promise<z.infer<typeof ResignationSchema>> {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`${WebUrl}/api/resignation-approval/view-history/${EmpRes_ID}`);
            if (!data || !Array.isArray(data) || data.length === 0) {
                toast(
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h3 className="font-semibold text-white">No Data Found</h3>
                            <p className="mt-1 text-sm text-white/90">The resignation record could not be loaded.</p>
                        </div>
                        <button onClick={() => toast.dismiss()} className="text-white transition hover:text-white/70">
                            <X size={16} />
                        </button>
                    </div>,
                    {
                        duration: 5000,
                        style: {
                            backgroundColor: '#dc2626',
                            borderRadius: '0.5rem',
                            padding: '1rem 1.25rem',
                        },
                    },
                );
                setTimeout(() => {
                    router.get(route('myapproval'));
                }, 700);

                return defaultValues;
            }
            if (Array.isArray(data) && data.length > 0) {
                setisSubmitted(1);
                setisResignationFile(data[0].ResignationFileName);
                setisEmployeeName(data[0].FullName);
                setisExpired(data[0].isExpired);
                setisSTatus(data[0].Status);

                if (data[0].Status !== 'Pending') {
                    const status = data[0].Status;
                    const isAcknowledge = status === 'Acknowledge';
                    const isRevision = status === 'Subject for Revision';

                    const backgroundColor = isAcknowledge ? '#16a34a' : isRevision ? '#d97706' : '#6b7280';
                    const textColor = '#ffffff';

                    toast(
                        <div className="flex w-full items-start justify-between gap-4">
                            <div>
                                <h3 className="font-semibold text-white">Notification</h3>
                                <p className="mt-1 text-sm text-white/90">
                                    This record is already <strong>{status}</strong>
                                </p>
                            </div>
                            <button
                                onClick={() => toast.dismiss()}
                                className="mt-1 rounded-md bg-white/20 px-4 py-1 text-sm font-medium text-white transition hover:bg-white/30"
                            >
                                X
                            </button>
                        </div>,
                        {
                            duration: Infinity,
                            style: {
                                backgroundColor,
                                color: textColor,
                                padding: '1rem 1.25rem',
                                borderRadius: '0.5rem',
                            },
                        },
                    );
                }
            }
            return {
                ResignationFileName: data[0].ResignationFileName || '',
                EffectiveDate: data[0].EffectiveDate || '',
                PersonalEmail: data[0].PersonalEmail || '',
                Reason: data[0].Reason || '',
            };
        } catch (error) {
            return defaultValues;
        } finally {
            setIsLoading(false);
        }
    }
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
        const count = Math.min(isDeclineReason?.length ?? 0, 150);
        setDeclinedReasonCount(count);
    }, [isDeclineReason]);
    /** ------------------------- Back Function [Back Button] ---------------------------------- */
    const onBack = async () => {
        setisLoadingSubmit(true);
        router.get(route('myapproval'));
    };
    const onDeclined = async () => {
        setisLoadingSubmit(true);
        const result = await Swal.fire({
            title: 'Warning',
            text: 'Are you sure you want to subject for revision this resignation?',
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
                formData.append('Remarks', String(isDeclineReason));
                formData.append('EmpRes_ID', String(EmpRes_ID));
                const response = await axios.post(`${WebUrl}/api/resignation-approval/decline-resignation`, formData, {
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
                        router.get(route('myapproval'));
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
    };
    /** ------------------------- Submition Function [Submit Button] ---------------------------------- */
    const onSubmit = async (values: z.infer<typeof ResignationSchema>) => {};
    /** ------------------------- Submition Function [Approved Button] -------------------------------- */
    const onApprove = async (values: z.infer<typeof ResignationSchema>) => {
        setisLoadingSubmit(true);
        try {
            const result = await Swal.fire({
                title: 'Warning',
                text: 'Are you sure you want to approve this resignation?',
                icon: 'warning',
                showCancelButton: true,
                cancelButtonText: 'Cancel',
                confirmButtonText: 'Yes, acknowledge it!',
                confirmButtonColor: '#1f878f',
                cancelButtonColor: '#d33',
                allowOutsideClick: false,
            });
            if (result.isConfirmed) {
                try {
                    const formData = new FormData();
                    formData.append('EmpRes_ID', String(EmpRes_ID));
                    const response = await axios.post(`${WebUrl}/api/resignation-approval/approve-resignation`, formData, {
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
                            router.get(route('myapproval'));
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
            <Head title="Resignation Details" />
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
                                    <BreadcrumbLink className="text-[0.75rem] text-slate-600">
                                        <BuildingIcon></BuildingIcon>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <BreadcrumbLink className="text-[0.75rem]0">{user.info?.location?.LocationCode}</BreadcrumbLink>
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
                    {/* ----------------For STATUS INDICATION Pending | Approved | Accepted -------------------- */}

                    {/* <div className="text-md mt-2 mb-2 flex w-full items-center justify-end">
                        <span className="font-semibold">{isEmployeeName}'s &nbsp; Resignation Letter</span>
                    </div> */}
                    <Card className="bg-background h-12 w-[25%] rounded-md border shadow-sm">
                        <CardContent className="flex h-full items-center px-4 py-0">
                            <div className="flex items-center gap-2 text-sm">
                                <span className="truncate text-xs font-bold">{isEmployeeName}</span>
                                <span className="text-muted-foreground text-xs">RESIGNATION LETTER</span>
                            </div>
                        </CardContent>
                    </Card>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4">
                            {/* Upload Card */}
                            {/* {isSubmitted === 0 ? <></> : <></>} */}

                            <Card className="w-full border shadow-sm">
                                <CardContent className="p-0">
                                    {viewMode ? (
                                        <div className="flex flex-col items-center p-2">
                                            <div className="bg-background mb-4 w-full max-w-3xl overflow-auto rounded-md shadow-sm">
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
                                            <Button type="button" onClick={() => setViewMode(false)} variant="outline" size="sm" className="mt-4">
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
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            <Card className="bg-background w-full shadow-sm">
                                <CardContent className="space-y-6 p-6">
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <FormField
                                                control={form.control}
                                                name={'EffectiveDate'}
                                                render={({ field }) => (
                                                    <FormItem className="mt-1">
                                                        <FormLabel className="text-foreground">Effective Date</FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                {...field}
                                                                type="date"
                                                                min={new Date().toISOString().split('T')[0]}
                                                                className="w-full rounded-[0.25rem] text-sm shadow-sm transition duration-200 focus:border-[#fafafa] focus:ring focus:ring-[#fafafa]"
                                                                readOnly={isSubmitted === 1}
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
                                                        <FormLabel className="text-foreground">Active Personal Email</FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                {...field}
                                                                type="email"
                                                                className="w-full rounded-[0.25rem] text-sm shadow-sm transition duration-200 focus:border-[#fafafa] focus:ring focus:ring-[#fafafa]"
                                                                readOnly={isSubmitted === 1}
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
                                                    <FormLabel className="text-foreground">Reason</FormLabel>
                                                    <FormControl>
                                                        <div>
                                                            <Textarea
                                                                {...field}
                                                                maxLength={500}
                                                                placeholder="Please provide the reason for your resignation"
                                                                readOnly={isSubmitted === 1}
                                                                className="bg-background min-h-[120px] resize-none focus:border-blue-500 focus:ring-blue-500"
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="mt-4 flex justify-end space-x-4">
                                <Button
                                    type="submit"
                                    className="bg-background flex cursor-pointer items-center gap-2 rounded-sm text-black shadow-md transition hover:bg-[#e9e9e9] dark:border-[0.01rem] dark:border-[#727272] dark:text-white dark:hover:bg-[#181717] dark:hover:text-white"
                                    onClick={onBack}
                                    disabled={isLoadingSubmit}
                                >
                                    <SkipBack size={20} />
                                    {isLoadingSubmit ? 'Loading...' : 'Back'}{' '}
                                </Button>
                                {/* Withdraw Resignation button triggers the Dialog */}
                                <AlertDialog open={isDecline} onOpenChange={setDecline}>
                                    <AlertDialogTrigger asChild>
                                        <Button
                                            type="button"
                                            className="flex cursor-pointer items-center gap-2 rounded-sm bg-red-600 px-10 py-3 font-bold text-white shadow-md transition hover:bg-red-700"
                                            onClick={() => setDecline(true)}
                                            disabled={isLoadingSubmit || isStatus != 'Pending'}
                                        >
                                            <X size={20} weight="bold" />
                                            {isLoadingSubmit ? 'Loading...' : 'Subject for Revision'}{' '}
                                        </Button>
                                    </AlertDialogTrigger>

                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="text-[1rem]">Decline</AlertDialogTitle>
                                            <AlertDialogDescription className="text-sm">Please indicate reason for declining</AlertDialogDescription>
                                        </AlertDialogHeader>

                                        <div className="mt-2">
                                            <textarea
                                                className="w-full resize-none rounded-[0.25rem] border border-gray-300 p-2 text-sm shadow-sm transition duration-200 focus:border-white focus:ring focus:ring-gray-100"
                                                rows={2}
                                                maxLength={150}
                                                value={isDeclineReason}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setDeclinedReason(value);
                                                }}
                                            ></textarea>
                                            <div className="mt-1 text-right text-xs">{DeclinedReasonCount}/150 characters</div>
                                        </div>

                                        <AlertDialogFooter>
                                            <AlertDialogCancel
                                                type="button"
                                                className="bg-background cursor-pointer rounded-[0.25rem] hover:bg-[#ebebeb]"
                                            >
                                                <X size={20} weight="bold" />
                                                {isLoadingSubmit ? 'Loading...' : 'Cancel'}{' '}
                                            </AlertDialogCancel>
                                            <AlertDialogAction
                                                type="button"
                                                className="cursor-pointer rounded-[0.25rem] bg-blue-600 px-10 py-3 text-white shadow-md transition hover:bg-blue-700"
                                                onClick={onDeclined}
                                                disabled={!isDeclineReason.trim() || isLoadingSubmit}
                                            >
                                                <DiceOneIcon size={20} />
                                                {isLoadingSubmit ? 'Loading...' : 'Done'}{' '}
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>

                                <Button
                                    type="submit"
                                    className="flex cursor-pointer items-center gap-2 rounded-sm bg-[#16a34a] px-10 py-3 font-bold text-white shadow-md transition hover:bg-[#13ba50]"
                                    onClick={form.handleSubmit(onApprove)}
                                    disabled={isLoadingSubmit || isStatus != 'Pending'}
                                >
                                    <Check size={20} weight="bold" className="shadow-sm" />
                                    {isLoadingSubmit ? 'Loading...' : 'Acknowledge'}{' '}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
            )}
        </AppLayout>
    );
}
