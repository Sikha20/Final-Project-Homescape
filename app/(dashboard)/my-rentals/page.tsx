import { checkPaymentStatus } from '@/actions/CheckPaymentStatus';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { sendEmail } from '@/actions/sendEmail';
import MyRentalsClient from './_components/MyRentalsClient';
import { TManageListingsPageProp } from '@/lib/types';

export default async function MyRentalsPage({ searchParams }: TManageListingsPageProp) {
  const { userId } = await auth();

  if (!userId) {
    return redirect('/sign-in');
  }

  const amount = (await searchParams)?.amount;
  const total_amount = (await searchParams)?.total_amount;
  const bank_reference = (await searchParams)?.bank_reference;
  const idx = (await searchParams)?.idx;
  const mobile = (await searchParams)?.mobile;
  const pidx = (await searchParams)?.pidx;
  const purchase_order_id = (await searchParams)?.purchase_order_id;
  const purchase_order_name = (await searchParams)?.purchase_order_name;
  const status = (await searchParams)?.status;
  const t = (await searchParams)?.t;
  const tidx = (await searchParams)?.tidx;
  const token = (await searchParams)?.token;
  const transaction_id = (await searchParams)?.transaction_id;

  if (pidx && purchase_order_id) {
    try {
      const paymentStatus = await checkPaymentStatus(pidx);
      if (paymentStatus.response.status !== 'Completed') {
        return (
          <>
            <script dangerouslySetInnerHTML={{__html: `
              if (window.opener && !window.opener.closed) {
                window.opener.location.href = window.location.href;
                window.close();
              }
            `}} />
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
              <div className="bg-white p-10 rounded-[2rem] shadow-xl border border-gray-100 max-w-md w-full">
                <div className="text-center">
                  <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                     <span className="text-4xl text-red-500">✕</span>
                  </div>
                  <h2 className="text-3xl font-extrabold text-red-500 mb-4">Payment Failed</h2>
                  <p className="text-gray-600 mb-8 font-medium">Your rent payment could not be processed. Please try again later.</p>
                  <Link href={"/my-rentals"}>
                    <button className="bg-red-500 text-white w-full py-4 rounded-xl font-semibold text-lg hover:bg-red-600 transition-colors shadow-md active:scale-95">
                      Return to Rentals
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </>
        );
      }

      // Create payment record for the rent payment
      await db.payment.create({
        data: {
          amount: amount ? parseInt(amount) : null,
          total_amount: total_amount ? parseInt(total_amount) : null,
          bank_reference: bank_reference !== 'None' ? bank_reference : null,
          idx,
          mobile,
          pidx,
          propertyId: purchase_order_id,
          purchase_order_name,
          status,
          t,
          tidx,
          token,
          transaction_id,
          userUserId: userId,
        },
      });

      // Send confirmation email
      const user = await db.user.findUnique({
        where: { userId },
        include: { emails: true }
      });

      const userEmail = user?.emails?.[0]?.email;
      if (userEmail) {
        const emailContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h2 style="color: #789274;">Rent Payment Successful!</h2>
            <p>Hi ${user?.name || "there"},</p>
            <p>We are thrilled to let you know that your rent payment of <strong>NRs. ${(amount ? parseInt(amount) / 100 : 0).toLocaleString()}</strong> was successfully processed!</p>
            <p>Your landlord will receive the payment shortly.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 13px; color: #888;">Transaction ID: ${transaction_id || pidx}</p>
            <p style="font-size: 13px; color: #888;">Thank you for using Homescape.</p>
          </div>
        `;
        
        await sendEmail({
          to: userEmail,
          subject: 'Homescape - Rent Payment Successful',
          message: emailContent
        });
      }

      return (
        <>
          <script dangerouslySetInnerHTML={{__html: `
            if (window.opener && !window.opener.closed) {
              window.opener.location.href = window.location.href;
              window.close();
            }
          `}} />
          <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-10 rounded-[2rem] shadow-xl border border-gray-100 max-w-md w-full">
              <div className="text-center">
                <div className="w-20 h-20 bg-[#789274]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                   <span className="text-4xl text-[#789274]">✓</span>
                </div>
                <h2 className="text-3xl font-extrabold text-[#789274] mb-4">Rent Paid!</h2>
                <p className="text-gray-600 mb-8 font-medium">Your rent has been submitted successfully for this cycle.</p>
                <Link href={"/my-rentals"}>
                  <button className="bg-[#789274] w-full text-white py-4 rounded-xl text-lg font-semibold hover:bg-[#5a6d56] transition-colors shadow-lg hover:shadow-[#789274]/30 active:scale-95">
                    View My Rentals
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </>
      );
    } catch (error) {
      console.error("Error in MyRentals verification:", error);
    }
  }

  // Fetch current user's rentals
  const rentals = await db.rental.findMany({
    where: { 
      userId,
      property: {
        Payment: {
          some: {
            userUserId: userId
          }
        }
      }
    },
    include: {
      property: {
        include: {
          landlord: true,
          images: true,
          Payment: {
            where: { userUserId: userId },
            orderBy: { createdAt: "desc" },
            take: 1
          }
        }
      }
    },
    orderBy: { createdAt: "desc" },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <MyRentalsClient rentals={rentals as any} />;
}
