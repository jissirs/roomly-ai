import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteAccount, getCurrentUser, updateProfile } from '../../lib/auth'
import './SettingsPage.css'

const CONFIRM_WORD = 'ลบบัญชี'

function SettingsPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getCurrentUser())
  const [firstName, lastName] = (user?.name ?? '').split(' ')
  const [nameDraft, setNameDraft] = useState({ firstName: firstName ?? '', lastName: lastName ?? '' })
  const [nameStatus, setNameStatus] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleteState, setDeleteState] = useState({ busy: false, error: '' })

  async function saveName(event) {
    event.preventDefault()
    setNameStatus('saving')
    try {
      setUser(await updateProfile({ firstName: nameDraft.firstName.trim(), lastName: nameDraft.lastName.trim() }))
      setNameStatus('saved')
    } catch {
      setNameStatus('error')
    }
  }

  async function removeAccount() {
    if (confirmText.trim() !== CONFIRM_WORD || deleteState.busy) return
    setDeleteState({ busy: true, error: '' })
    try {
      await deleteAccount()
      navigate('/', { replace: true })
    } catch (error) {
      setDeleteState({ busy: false, error: error.message || 'ลบบัญชีไม่สำเร็จ กรุณาลองใหม่' })
    }
  }

  return (
    <div className="settings-shell">
      <header className="settings-topbar">
        <Link to="/home">← กลับหน้าหลัก</Link>
        <span>ROOMLY AI · SETTINGS</span>
      </header>

      <main className="settings-content">
        <p className="settings-eyebrow">บัญชีผู้ใช้</p>
        <h1>ตั้งค่า</h1>

        <section className="settings-card">
          <div>
            <span>อีเมล</span>
            <strong>{user?.email || '—'}</strong>
          </div>
        </section>

        <form className="settings-card" onSubmit={saveName}>
          <span>ชื่อที่แสดง</span>
          <div className="settings-fields">
            <input aria-label="ชื่อ" placeholder="ชื่อ" maxLength="60" value={nameDraft.firstName} onChange={(event) => { setNameDraft((current) => ({ ...current, firstName: event.target.value })); setNameStatus('') }} />
            <input aria-label="นามสกุล" placeholder="นามสกุล" maxLength="60" value={nameDraft.lastName} onChange={(event) => { setNameDraft((current) => ({ ...current, lastName: event.target.value })); setNameStatus('') }} />
          </div>
          <div>
            <small className={nameStatus === 'error' ? 'is-error' : ''}>{nameStatus === 'saved' ? 'บันทึกแล้ว' : nameStatus === 'error' ? 'บันทึกไม่สำเร็จ กรุณาลองใหม่' : ''}</small>
            <button type="submit" disabled={nameStatus === 'saving'}>{nameStatus === 'saving' ? 'กำลังบันทึก...' : 'บันทึกชื่อ'}</button>
          </div>
        </form>

        <section className="settings-card settings-danger">
          <span>ลบบัญชี</span>
          <p>ลบบัญชี โปรเจกต์ทั้งหมด ภาพห้อง และภาพที่ AI สร้าง ออกจากระบบถาวร กู้คืนไม่ได้</p>
          {confirming ? (
            <>
              <label>พิมพ์คำว่า “{CONFIRM_WORD}” เพื่อยืนยัน
                <input value={confirmText} onChange={(event) => setConfirmText(event.target.value)} autoComplete="off" />
              </label>
              {deleteState.error ? <small className="is-error" role="alert">{deleteState.error}</small> : null}
              <div>
                <button type="button" onClick={() => { setConfirming(false); setConfirmText('') }} disabled={deleteState.busy}>ยกเลิก</button>
                <button type="button" className="is-danger" onClick={removeAccount} disabled={confirmText.trim() !== CONFIRM_WORD || deleteState.busy}>{deleteState.busy ? 'กำลังลบ...' : 'ลบบัญชีถาวร'}</button>
              </div>
            </>
          ) : (
            <div><button type="button" className="is-danger" onClick={() => setConfirming(true)}>ลบบัญชี…</button></div>
          )}
        </section>

        <p className="settings-note"><Link to="/terms">ข้อกำหนดการใช้งาน</Link> · <Link to="/privacy">นโยบายความเป็นส่วนตัว</Link></p>
      </main>
    </div>
  )
}

export default SettingsPage
