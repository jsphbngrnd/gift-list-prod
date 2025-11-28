'use client';

import Link from 'next/link';
import Navbar from './Navbar';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <div className="bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <h1 className="text-5xl font-bold text-gray-900 mb-6">
                Create & Share Your
                <span className="text-blue-600"> Gift List</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                Make gift-giving easier this holiday season. Create your wishlist, share it with friends and family, and let them claim gifts directly.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors shadow-lg"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/login"
                  className="bg-white hover:bg-gray-50 text-gray-900 font-semibold px-8 py-4 rounded-lg text-lg border-2 border-gray-300 transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Create your list in minutes and start sharing with your loved ones
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Create Your List
              </h3>
              <p className="text-gray-600">
                Add gifts with names, links, prices, and pictures. Our auto-fill feature makes it quick and easy.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="text-5xl mb-4">🔗</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Share Your Link
              </h3>
              <p className="text-gray-600">
                Get a unique link to your list that you can share with friends and family via text, email, or social media.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                They Claim Gifts
              </h3>
              <p className="text-gray-600">
                Visitors can check off items they want to buy, so you avoid duplicate gifts and everyone knows what's taken.
              </p>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-blue-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Use Gift List?
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No More Duplicate Gifts
                  </h3>
                  <p className="text-gray-600">
                    See what's already been claimed so you don't buy the same gift twice.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Easy to Use
                  </h3>
                  <p className="text-gray-600">
                    Simple interface that anyone can use. No complicated setup required.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Auto-Fill Product Info
                  </h3>
                  <p className="text-gray-600">
                    Just paste a product link and we'll automatically extract the name, price, and image.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
                  ✓
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Free Forever
                  </h3>
                  <p className="text-gray-600">
                    Create unlimited lists and share with unlimited people. No credit card required.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Ready to Create Your Gift List?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join thousands of people making gift-giving easier this holiday season.
            </p>
            <Link
              href="/signup"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors shadow-lg"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

