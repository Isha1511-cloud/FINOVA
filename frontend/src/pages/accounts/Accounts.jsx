


import {useState} from 'react';import {Link,useParams} from 'react-router-dom';
import {
        Eye, EyeOff, Send, ArrowDownToLine,
        ArrowUpFromLine, ArrowLeftRight, FileText, Plus, X
} from 'lucide-react';
import {useAsync} from '../../hooks/useAsync.js';import {accountService} from '../../services/index.js';import {useApp} from '../../context/AppContext.jsx';
import {Card,Skeleton,ErrorState,EmptyState,PageHeader,Badge,Amt} from '../../components/common/ui.jsx';import AccountCard from '../../components/banking/AccountCard.jsx';import {mask,dt} from '../../utils/format.js';

export default function Accounts() {
  const { data, loading, error, reload } = useAsync(accountService.list);

  const [showForm, setShowForm] = useState(false);
  const [accountType, setAccountType] = useState('savings');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const result = await accountService.create({ accountType });
      setMessage(result.message || 'Account created successfully.');
      setShowForm(false);
      setAccountType('savings');
      await reload();
    } catch (err) {
      setMessage(err.message || 'Unable to create account.');
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <ErrorState
        message="Unable to load your accounts. Please try again."
        onRetry={reload}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="My Accounts"
        sub="All your FINOVA accounts in one place."
      />

      <div className="mb-5 flex justify-end">
        <button
          type="button"
          className="btn-p flex items-center gap-2"
          onClick={() => {
            setShowForm(!showForm);
            setMessage('');
          }}
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Close' : 'Create New Account'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-xl border border-slate-200 p-5 dark:border-slate-700"
        >
          <h2 className="mb-4 text-lg font-semibold">Open a New Account</h2>

          <label htmlFor="accountType" className="mb-2 block text-sm font-medium">
            Select Account Type
          </label>

          <select
            id="accountType"
            className="w-full rounded-lg border border-slate-300 p-3 dark:border-slate-700 dark:bg-slate-900"
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
          >
            <option value="savings">Savings Account</option>
            <option value="current">Current Account</option>
            <option value="salary">Salary Account</option>
            <option value="fixed_deposit">Fixed Deposit Account</option>
          </select>

          <button
            type="submit"
            className="btn-p mt-4"
            disabled={saving}
          >
            {saving ? 'Creating...' : 'Create Account'}
          </button>
        </form>
      )}

      {message && <p className="mb-4 text-sm" role="status">{message}</p>}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : !data?.length ? (
        <EmptyState
          title="No accounts yet."
          hint="Your accounts will appear here once they are opened."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.map((a) => (
            <div key={a.id} className="space-y-2">
              <AccountCard a={a} />
              <Link className="btn-s w-full" to={`/accounts/${a.id}`}>
                View details
              </Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

const Num=({n})=>{const[s,set]=useState(false);return<span className="inline-flex items-center gap-2 font-mono">{s?n:mask(n)}<button aria-label={s?'Hide account number':'Show account number'} onClick={()=>set(!s)}>{s?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></span>};
export function AccountDetails(){const{accountId:id}=useParams();const{user}=useApp();const{data:a,loading,error,reload}=useAsync(()=>accountService.get(id),[id]);
 if(loading)return<Skeleton className="h-96"/>;if(error)return<ErrorState message="Unable to load this account. Please try again." onRetry={reload}/>;
 const rows=[['Account holder',user?.name],['Account number',<Num n={a.number}/>],['Masked number',mask(a.number)],['Account type',a.type],['IFSC',a.ifsc],['Branch',a.branch||'—'],['Opening date',dt(a.opened)],['Current balance',<Amt v={a.balance}/>],['Available balance',<Amt v={a.available}/>],['Status',<Badge tone="green">{a.status}</Badge>]];
 const A=[['Transfer',Send,'/transfer'],['Deposit',ArrowDownToLine,'/deposit'],['Withdraw',ArrowUpFromLine,'/withdraw'],['View transactions',ArrowLeftRight,`/transactions?accountId=${a.id}`],['Statement',FileText,`/statements?accountId=${a.id}`]];
 return<><PageHeader title={a.type} sub="Account details"><Link className="btn-s" to="/accounts">All accounts</Link></PageHeader><div className="grid gap-4 lg:grid-cols-3"><div className="space-y-4"><AccountCard a={a} detailed/></div>
  <Card className="lg:col-span-2"><dl className="grid gap-4 sm:grid-cols-2">{rows.map(([k,v])=><div key={k}><dt className="muted text-xs">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl><div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">{A.map(([l,I,to],i)=><Link key={l} to={to} className={i?'btn-s':'btn-p'}><I className="h-4 w-4"/>{l}</Link>)}</div></Card></div></>}
